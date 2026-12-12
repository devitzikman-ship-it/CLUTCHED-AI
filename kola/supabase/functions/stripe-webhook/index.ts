import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import Stripe from "https://esm.sh/stripe@14";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!);
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const PACK_CREDITS: Record<string, number> = {
  starter: 50,
  exam: 200,
  semester: 600,
};

async function addCredits(
  userId: string,
  packId: string,
  idempotencyId: string,
  amountCents: number
): Promise<Response> {
  const credits = PACK_CREDITS[packId] ?? 0;
  if (credits === 0) {
    console.error("Unknown pack_id:", packId);
    return new Response("Unknown package", { status: 400 });
  }

  const { data: insertedRow, error: insertErr } = await supabase
    .from("credit_purchases")
    .insert({
      user_id: userId,
      stripe_session_id: idempotencyId,
      credits,
      amount_cents: amountCents,
    })
    .select("id")
    .single();

  if (insertErr) {
    if (insertErr.code === "23505") {
      return new Response(JSON.stringify({ received: true, duplicate: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    console.error("credit_purchases insert failed:", insertErr.message);
    return new Response("Database error", { status: 500 });
  }

  if (insertedRow) {
    const { error: creditErr } = await supabase.rpc("add_credits", {
      p_user_id: userId,
      p_amount: credits,
    });

    if (creditErr) {
      console.error("add_credits failed for user:", userId, creditErr.message);
      return new Response("Credit update failed", { status: 500 });
    }
  }

  return new Response(JSON.stringify({ received: true, credits }), {
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  const sig = req.headers.get("stripe-signature");
  if (!sig) return new Response("No signature", { status: 400 });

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
    const packId = session.metadata?.pack_id;
    if (!userId || !packId) {
      console.error("Missing metadata in checkout session:", session.id);
      return new Response("Missing metadata", { status: 400 });
    }

    const customerId = typeof session.customer === "string"
      ? session.customer
      : session.customer?.id;
    if (customerId) {
      await supabase
        .from("profiles")
        .update({ stripe_customer_id: customerId })
        .eq("id", userId);
    }

    return addCredits(userId, packId, session.id, session.amount_total || 0);
  }

  if (event.type === "invoice.paid") {
    const invoice = event.data.object as Stripe.Invoice;
    if (invoice.billing_reason === "subscription_create") {
      return new Response(JSON.stringify({ received: true, skipped: "initial invoice handled by checkout.session.completed" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const subId = typeof invoice.subscription === "string"
      ? invoice.subscription
      : invoice.subscription?.id;
    if (!subId) {
      console.error("No subscription on invoice:", invoice.id);
      return new Response("No subscription", { status: 400 });
    }

    const sub = await stripe.subscriptions.retrieve(subId);
    const userId = sub.metadata?.user_id;
    const packId = sub.metadata?.pack_id;
    if (!userId || !packId) {
      console.error("Missing metadata on subscription:", subId);
      return new Response("Missing subscription metadata", { status: 400 });
    }

    return addCredits(userId, packId, invoice.id, invoice.amount_paid || 0);
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    const userId = sub.metadata?.user_id;
    console.log("Subscription cancelled:", sub.id, "user:", userId);
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
