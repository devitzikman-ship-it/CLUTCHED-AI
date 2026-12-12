import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ANTHROPIC_KEY = Deno.env.get("ANTHROPIC_API_KEY")!;
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ALLOWED_ORIGIN = Deno.env.get("SITE_URL") || "https://clutched-ai.vercel.app";

const TIER_CONFIG: Record<string, { model: string; maxTokens: number; credits: number }> = {
  fast: { model: "claude-haiku-4-5-20251001", maxTokens: 1024, credits: 1 },
  smart: { model: "claude-sonnet-5-5", maxTokens: 2048, credits: 3 },
};

const SYSTEM =
  "You are a concise exam study assistant. Answer directly, accurately, and briefly. No code fences, no pleasantries. When there is a clear answer or correct option, wrap it in **bold** like **answer here**. Keep responses short.";

const MAX_BODY_BYTES = 5 * 1024 * 1024; // 5 MB (screenshots are base64-encoded images)

// --- Per-instance rate limiter (max 10 req/min per user) ---
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(userId: string): boolean {
  const now = Date.now();
  let timestamps = rateBuckets.get(userId);
  if (!timestamps) {
    timestamps = [];
    rateBuckets.set(userId, timestamps);
  }
  // Evict expired entries
  while (timestamps.length > 0 && timestamps[0] <= now - RATE_WINDOW_MS) {
    timestamps.shift();
  }
  if (timestamps.length >= RATE_LIMIT) {
    return true;
  }
  timestamps.push(now);
  return false;
}

const VALID_ROLES = new Set(["user", "assistant"]);

function corsHeaders(): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Headers": "authorization, content-type",
  };
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders() });
  }

  // --- Content-Length check ---
  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > MAX_BODY_BYTES) {
    return json({ error: "Request body too large" }, 413);
  }

  // --- JWT auth ---
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Unauthorized" }, 401);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
  const {
    data: { user },
    error: authErr,
  } = await supabase.auth.getUser(authHeader.slice(7));
  if (authErr || !user) return json({ error: "Invalid token" }, 401);

  // --- Rate limit ---
  if (isRateLimited(user.id)) {
    return json({ error: "Rate limit exceeded. Max 10 requests per minute." }, 429);
  }

  // --- Parse & validate body (double-check size after reading) ---
  const bodyText = await req.text();
  if (bodyText.length > MAX_BODY_BYTES) {
    return json({ error: "Request body too large" }, 413);
  }

  let parsed: { question?: unknown; tier?: unknown; history?: unknown; image?: unknown };
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const { question, tier, history, image } = parsed;
  const hasImage = typeof image === "string" && image.length > 100;
  // Force smart tier when image is attached (vision requires a capable model)
  const effectiveTier = hasImage ? "smart" : (tier as string);
  const cfg = TIER_CONFIG[effectiveTier];
  if (!cfg) return json({ error: "Invalid tier" }, 400);

  // --- Atomic credit deduction ---
  const { data: newBalance, error: deductErr } = await supabase.rpc("deduct_credits", {
    p_user_id: user.id,
    p_amount: cfg.credits,
  });

  if (deductErr || newBalance === null) {
    // Could not deduct: either insufficient credits or DB error
    return json({ error: "Insufficient credits" }, 402);
  }

  // --- Build messages with role validation ---
  const messages: Array<{ role: string; content: string }> = [];
  if (Array.isArray(history)) {
    for (const m of history.slice(-4)) {
      if (!m || typeof m.role !== "string" || !VALID_ROLES.has(m.role)) continue;
      const content = String(m.content ?? "").slice(0, 2000).trim();
      if (!content) continue; // skip empty messages (e.g. placeholder assistant bubbles)
      messages.push({ role: m.role, content });
    }
  }

  // Ensure messages alternate roles; drop any trailing entry that would
  // create a duplicate of the final "user" role we append below.
  while (messages.length > 0 && messages[messages.length - 1].role === "user") {
    messages.pop();
  }

  // Build the final user message — with image if provided
  const imageBase64 = typeof image === "string" && image.length > 100 ? image : null;
  if (imageBase64) {
    messages.push({
      role: "user",
      content: [
        {
          type: "image",
          source: {
            type: "base64",
            media_type: "image/jpeg",
            data: imageBase64,
          },
        },
        {
          type: "text",
          text: String(question).slice(0, 3000),
        },
      ] as unknown as string,
    });
  } else {
    messages.push({ role: "user", content: String(question).slice(0, 3000) });
  }

  // --- Call Anthropic API with streaming ---
  const aiRes = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": ANTHROPIC_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: cfg.maxTokens,
      stream: true,
      system: SYSTEM,
      messages,
    }),
  });

  if (!aiRes.ok) {
    const errBody = await aiRes.text().catch(() => "");
    console.error(`Anthropic ${aiRes.status}: ${errBody}`);
    await supabase.rpc("add_credits", { p_user_id: user.id, p_amount: cfg.credits });
    let detail = "AI provider error";
    try {
      const parsed = JSON.parse(errBody);
      if (parsed?.error?.message) detail = parsed.error.message;
    } catch { /* use default */ }
    return json({ error: detail }, 502);
  }

  let inputTokens = 0;
  let outputTokens = 0;

  const stream = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      const reader = aiRes.body!.getReader();
      const dec = new TextDecoder();
      let buf = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split("\n");
          buf = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const raw = line.slice(6);
            if (raw === "[DONE]") continue;
            try {
              const ev = JSON.parse(raw);
              if (ev.type === "content_block_delta" && ev.delta?.text) {
                controller.enqueue(enc.encode(`data: ${JSON.stringify({ t: ev.delta.text })}\n\n`));
              }
              if (ev.type === "message_start" && ev.message?.usage) {
                inputTokens = ev.message.usage.input_tokens || 0;
              }
              if (ev.type === "message_delta" && ev.usage) {
                outputTokens = ev.usage.output_tokens || 0;
              }
            } catch {
              // skip malformed SSE frames
            }
          }
        }

        controller.enqueue(
          enc.encode(`data: ${JSON.stringify({ done: true, credits: newBalance })}\n\n`)
        );

        // Await usage_logs insert instead of fire-and-forget
        const { error: logErr } = await supabase.from("usage_logs").insert({
          user_id: user.id,
          tier,
          model: cfg.model,
          input_tokens: inputTokens,
          output_tokens: outputTokens,
          credits_used: cfg.credits,
        });
        if (logErr) {
          console.error("usage_logs insert failed:", logErr.message);
        }

        // Fire auto top-up if balance dropped below threshold
        if (typeof newBalance === "number" && newBalance < 15) {
          const topupUrl = `${SUPABASE_URL}/functions/v1/auto-topup`;
          fetch(topupUrl, {
            method: "POST",
            headers: {
              Authorization: authHeader,
              "Content-Type": "application/json",
            },
          }).catch((e) => console.error("auto-topup fire failed:", e.message));
        }
      } catch {
        controller.enqueue(enc.encode(`data: ${JSON.stringify({ error: "Stream error" })}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
      ...corsHeaders(),
    },
  });
});
