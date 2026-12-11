import { getPlan, type PlanId } from '@/lib/plans'
import { siteUrl } from '@/lib/server/env'
import { STOP_LINE } from '@/lib/server/notify'

// Email clients ignore CSS variables, so the palette is spelled out once here.
const C = {
  page: '#E6F1FD', // design-ok
  card: '#FFFFFF', // design-ok
  ink: '#08122B', // design-ok
  soft: '#3C5380', // design-ok
  accent: '#0A60EB', // design-ok
  solid: '#0B1530', // design-ok
  line: '#D7E5F8', // design-ok
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const date = (iso: string) => new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(iso)) + ' UTC'

type Shell = { preheader: string; heading: string; body: string; cta?: { label: string; href: string }; footer?: string }

function shell({ preheader, heading, body, cta, footer }: Shell): string {
  const button = cta
    ? `<tr><td style="padding:8px 0 4px"><a href="${esc(cta.href)}" style="display:inline-block;background:${C.solid};color:${C.card};text-decoration:none;font-weight:700;font-size:16px;padding:14px 28px;border-radius:999px">${esc(cta.label)}</a></td></tr>`
    : ''
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:${C.page};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${C.ink}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 8px 16px;font-size:20px;font-weight:900;letter-spacing:-0.04em"><img src="${siteUrl()}/brand/logo-128.png" width="36" height="36" alt="" style="vertical-align:middle;margin-right:6px;border:0">Clutched AI</td></tr>
<tr><td style="background:${C.card};border-radius:24px;padding:32px;border:1px solid ${C.line}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td style="font-size:28px;line-height:1.15;font-weight:900;letter-spacing:-0.03em;padding-bottom:12px">${esc(heading)}</td></tr>
<tr><td style="font-size:16px;line-height:1.6;color:${C.soft};padding-bottom:20px">${body}</td></tr>
${button}
</table></td></tr>
<tr><td style="padding:20px 8px 0;font-size:12px;line-height:1.5;color:${C.soft}">${footer ?? `Manage your plan and Macs in your <a href="${siteUrl()}/account" style="color:${C.accent}">account</a>.`}</td></tr>
</table></td></tr></table></body></html>`
}

type Built = { subject: string; html: string; text: string }

export function keyDelivery(args: { planId: PlanId; key: string; expiresAt: string; renews: boolean }): Built {
  const plan = getPlan(args.planId)
  const subject = 'Your Clutched AI key is ready'
  const keyBox = `<div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:22px;font-weight:700;letter-spacing:0.06em;background:${C.page};border-radius:16px;padding:16px 20px;color:${C.ink}">${esc(args.key)}</div>`
  const end = args.renews ? `Renews automatically. Cancel anytime in your account.` : `Access runs until ${esc(date(args.expiresAt))}.`
  const html = shell({
    preheader: `${plan.name} is active. Here is your key.`,
    heading: 'You are in. Here is your key.',
    body: `<p style="margin:0 0 16px">Thanks for your order. Your <strong style="color:${C.ink}">${esc(plan.name)}</strong> is active.</p>${keyBox}<p style="margin:16px 0 0">${end}</p><ol style="padding-left:20px;margin:16px 0 0"><li>Download the app.</li><li>Sign in with your phone.</li><li>Paste your key.</li></ol>`,
    cta: { label: 'Download for Mac', href: `${siteUrl()}/download` },
  })
  const text = `You are in. Your ${plan.name} is active.\n\nKey: ${args.key}\n${args.renews ? 'Renews automatically. Cancel anytime in your account.' : `Access runs until ${date(args.expiresAt)}.`}\n\n1. Download the app: ${siteUrl()}/download\n2. Sign in with your phone.\n3. Paste your key.\n\nManage your plan: ${siteUrl()}/account`
  return { subject, html, text }
}

export function renewalReceipt(args: { planId: PlanId; expiresAt: string; amount: string }): Built {
  const plan = getPlan(args.planId)
  const subject = `Your ${plan.name} renewed`
  const html = shell({
    preheader: `${args.amount} paid. Access extended.`,
    heading: 'Renewed. Keep going.',
    body: `<p style="margin:0">We charged ${esc(args.amount)} for your ${esc(plan.name)}. Access now runs until ${esc(date(args.expiresAt))}.</p>`,
    cta: { label: 'Open your account', href: `${siteUrl()}/account` },
  })
  return { subject, html, text: `Renewed. We charged ${args.amount} for your ${plan.name}. Access runs until ${date(args.expiresAt)}.\n${siteUrl()}/account` }
}

export function expiringSoon(args: { planId: PlanId; expiresAt: string }): Built {
  const plan = getPlan(args.planId)
  const subject = 'Your Clutched AI pass ends in 24 hours'
  const html = shell({
    preheader: 'Renew now so you do not lose a day.',
    heading: 'Your pass ends tomorrow.',
    body: `<p style="margin:0">Your ${esc(plan.name)} ends ${esc(date(args.expiresAt))}. Renew now and keep your streak.</p>`,
    cta: { label: 'Renew', href: `${siteUrl()}/pricing` },
  })
  return { subject, html, text: `Your ${plan.name} ends ${date(args.expiresAt)}. Renew: ${siteUrl()}/pricing` }
}

export function subscriptionCanceled(args: { planId: PlanId; expiresAt: string }): Built {
  const plan = getPlan(args.planId)
  const subject = 'Your subscription is canceled'
  const html = shell({
    preheader: 'You keep access until the end of your period.',
    heading: 'Canceled. You keep access.',
    body: `<p style="margin:0">Your ${esc(plan.name)} will not renew. You keep full access until ${esc(date(args.expiresAt))}.</p>`,
    cta: { label: 'Resubscribe', href: `${siteUrl()}/pricing` },
  })
  return { subject, html, text: `Your ${plan.name} will not renew. You keep access until ${date(args.expiresAt)}.\nResubscribe: ${siteUrl()}/pricing` }
}

/** Marketing email. Only sent to people who opted in. */
export function productUpdate(args: { subject: string; message: string }): Built {
  const paragraphs = args.message
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px">${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')
  const html = shell({
    preheader: args.subject,
    heading: args.subject,
    body: paragraphs,
    cta: { label: 'See what is new', href: `${siteUrl()}/changelog` },
    footer: `You get these because you opted in. Turn them off any time in your <a href="${siteUrl()}/account" style="color:${C.accent}">account</a>.`,
  })
  return { subject: args.subject, html, text: `${args.message}\n\nSee what is new: ${siteUrl()}/changelog\nTurn these off in your account: ${siteUrl()}/account` }
}

// SMS. Transactional texts need no opt-out line. Marketing texts always carry one.
export const smsKey = (planId: PlanId, key: string) =>
  `Clutched AI: your ${getPlan(planId).name} key is ${key}. Get the app: ${siteUrl().replace(/^https?:\/\//, '')}/download`
export const smsRenewal = (planId: PlanId) => `Clutched AI: your ${getPlan(planId).name} renewed. Thanks for studying with us.`
export const smsExpiring = (planId: PlanId) =>
  `Clutched AI: your ${getPlan(planId).name} ends in 24 hours. Renew: ${siteUrl().replace(/^https?:\/\//, '')}/pricing`
export const smsUpdate = (message: string) => `Clutched AI: ${message} ${STOP_LINE}`
