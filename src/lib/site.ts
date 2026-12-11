export const site = {
  name: 'Clutched AI',
  tagline: 'AI that takes the exam with you.',
  description:
    'Clutched AI is an invisible Mac overlay powered by GPT and Claude. It floats above LockDown Browser, gives you instant answers, and is completely undetectable.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://clutched-ai.vercel.app',
  email: 'support@clutched.ai',
  version: '1.4.0',
  dmgSize: '86 MB',
  minMacOS: '13 Ventura',
} as const

export const nav = {
  product: [
    { href: '/#features', label: 'Invisible overlay', hint: 'Floats above any app' },
    { href: '/#features', label: 'Instant answers', hint: 'GPT & Claude under the hood' },
    { href: '/#features', label: 'Undetectable', hint: 'Screen-capture proof' },
    { href: '/#features', label: 'One hotkey', hint: 'Appears and disappears instantly' },
  ],
  resources: [
    { href: '/docs/install', label: 'Install guide', hint: 'Ready in a minute' },
    { href: '/changelog', label: 'Changelog', hint: 'What shipped' },
    { href: '/download', label: 'Download', hint: 'Get the Mac app' },
    { href: '/credits', label: 'Buy Credits', hint: 'Pay per question' },
    { href: '/support', label: 'Support', hint: 'Get help fast' },
  ],
} as const
