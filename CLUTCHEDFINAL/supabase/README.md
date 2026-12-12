# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Deploying functions

Run from the `kola` directory. Project ref: `zunnirqymzpnszhxxsld`.

```bash
npx supabase functions deploy ask --project-ref zunnirqymzpnszhxxsld
npx supabase functions deploy auto-topup --project-ref zunnirqymzpnszhxxsld
npx supabase functions deploy stripe-webhook --no-verify-jwt --project-ref zunnirqymzpnszhxxsld
```

`stripe-webhook` must use `--no-verify-jwt`. Stripe does not send a Supabase login token, so with JWT
verification on, every webhook is rejected with 401 before the function runs. The function verifies the
Stripe signature itself. Deploying it without the flag silently breaks credit delivery.
