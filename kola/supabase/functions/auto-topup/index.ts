import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const PACK_CREDITS: Record<string, number> = {
  starter: 50,
  exam: 200,
  semester: 600,
};

const PACK_CENTS: Record<string, number> = {
  starter: 499,
  exam: 1499,
  semester: 9999,
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return json({ error: "Unauthorized" }, 401);
  }

  const { data: { user }, error: authErr } = await supabase.auth.getUser(
    authHeader.slice(7)
  );
  if (authErr || !user) return json({ error: "Invalid token" }, 401);

  const locked = await supabase.rpc("try_lock_topup", { p_user_id: user.id });
  if (!locked.data) {
    return json({ skipped: true, reason: "not eligible or already locked" });
  }

  try {
    const { data: profile } = await supabase
      .from("profiles")
      .select("credits, auto_topup_pack, auto_topup_threshold, stripe_customer_id")
      .eq("id", user.id)
      .single();

    if (!profile?.stripe_customer_id) {
      console.error("No stripe_customer_id for user:", user.id);
      return json({ error: "no_payment_method" }, 400);
    }

    if (profile.credits >= profile.auto_topup_threshold) {
      return json({ skipped: true, reason: "balance recovered" });
    }

    const packId = profile.auto_topup_pack || "starter";
    const credits = PACK_CREDITS[packId];
    const amountCents = PACK_CENTS[packId];
    if (!credits || !amountCents) {
      return json({ error: "invalid_pack" }, 400);
    }

    const customer = await stripe.customers.retrieve(profile.stripe_customer_id);
    if (customer.deleted) {
      return json({ error: "customer_deleted" }, 400);
    }

    const defaultPm =
      (typeof customer.invoice_settings?.default_payment_method === "string"
        ? customer.invoice_settings.default_payment_method
        : customer.invoice_settings?.default_payment_method?.id) ||
      (typeof customer.default_source === "string"
        ? customer.default_source
        : customer.default_source?.id);

    if (!defaultPm) {
      console.error("No default payment method for customer:", profile.stripe_customer_id);
      return json({ error: "no_payment_method" }, 400);
    }

    const pi = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: "usd",
      customer: profile.stripe_customer_id,
      payment_method: defaultPm,
      off_session: true,
      confirm: true,
      metadata: {
        user_id: user.id,
        pack_id: packId,
        credits: String(credits),
        source: "auto_topup",
      },
    });

    if (pi.status !== "succeeded") {
      console.error("PaymentIntent not succeeded:", pi.id, pi.status);
      return json({ error: "payment_failed", status: pi.status }, 402);
    }

    const idempotencyId = `auto_topup_${pi.id}`;
    const { error: insertErr } = await supabase
      .from("credit_purchases")
      .insert({
        user_id: user.id,
        stripe_session_id: idempotencyId,
        credits,
        amount_cents: amountCents,
      });

    if (insertErr && insertErr.code !== "23505") {
      console.error("credit_purchases insert failed:", insertErr.message);
    }

    const { data: newBalance, error: creditErr } = await supabase.rpc("add_credits", {
      p_user_id: user.id,
      p_amount: credits,
    });

    if (creditErr) {
      console.error("add_credits failed:", creditErr.message);
      return json({ error: "credit_update_failed" }, 500);
    }

    console.log(
      `Auto top-up: user=${user.id} pack=${packId} credits=+${credits} balance=${newBalance} pi=${pi.id}`
    );

    return json({ topped_up: true, credits, new_balance: newBalance, payment_intent: pi.id });
  } catch (err) {
    const stripeErr = err as { type?: string; code?: string; message?: string };
    if (stripeErr.type === "StripeCardError") {
      console.error("Card declined for auto top-up:", user.id, stripeErr.code, stripeErr.message);
      await supabase.rpc("set_auto_topup", {
        p_user_id: user.id,
        p_enabled: false,
        p_pack: "starter",
        p_threshold: 10,
      });
      return json({ error: "card_declined", disabled: true }, 402);
    }
    console.error("Auto top-up error:", (err as Error).message);
    return json({ error: "internal" }, 500);
  } finally {
    await supabase.rpc("release_topup_lock", { p_user_id: user.id });
  }
});
