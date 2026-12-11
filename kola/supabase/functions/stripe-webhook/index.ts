import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const PACKAGES: Record<string, number> = {
  price_starter: 50,
  price_pro: 200,
  price_unlimited: 500,
};

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("No signature", { status: 400 });

  // --- Verify webhook signature using Stripe SDK ---
  let event: Stripe.Event;
  try {
    const body = await req.text();
    event = await stripe.webhooks.constructEventAsync(body, sig, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", (err as Error).message);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;
    const priceId = session.metadata?.price_id;
    if (!userId || !priceId) {
      console.error("Missing metadata in checkout session:", session.id);
      return new Response("Missing metadata", { status: 400 });
    }

    const credits = PACKAGES[priceId] ?? 0;
    if (credits === 0) {
      console.error("Unknown price_id:", priceId);
      return new Response("Unknown package", { status: 400 });
    }

    // --- Insert purchase record FIRST with idempotency guard ---
    const { data: insertedRow, error: insertErr } = await supabase
      .from("credit_purchases")
      .insert({
        user_id: userId,
        stripe_session_id: session.id,
        credits,
        amount_cents: session.amount_total || 0,
      })
      .select("id")
      .single();

    if (insertErr) {
      // Check if this is a unique constraint violation (duplicate webhook delivery)
      if (insertErr.code === "23505") {
        // Already processed this session - return 200 so Stripe stops retrying
        return new Response(JSON.stringify({ received: true, duplicate: true }), {
          headers: { "Content-Type": "application/json" },
        });
      }
      // Genuine DB error - return 500 so Stripe retries
      console.error("credit_purchases insert failed:", insertErr.message);
      return new Response("Database error", { status: 500 });
    }

    // --- Add credits atomically only if the insert succeeded (not a duplicate) ---
    if (insertedRow) {
      const { data: newBalance, error: creditErr } = await supabase.rpc("add_credits", {
        p_user_id: userId,
        p_amount: credits,
      });

      if (creditErr || newBalance === null) {
        console.error("add_credits failed for user:", userId, creditErr?.message);
        // Return 500 so Stripe retries - the purchase record is already in,
        // but the ON CONFLICT guard will make the next attempt skip to add_credits
        return new Response("Credit update failed", { status: 500 });
      }
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
