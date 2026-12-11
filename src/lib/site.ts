export const site = {
  name: 'Clutched AI',
  tagline: 'AI that takes the exam with you.',
  description:
    'Clutched AI is an invisible Mac overlay powered by GPT and Claude. It floats above LockDown Browser and gives you instant answers. No trace left behind.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://clutched-ai.vercel.app',
  email: 'support@clutched.ai',
  version: '1.4.0',
  dmgSize: '86 MB',
  minMacOS: '13 Ventura',
} as const

export const nav = {
  product: [
    { href: '/#features', label: 'Zero trace', hint: 'Screen-capture excluded, process hidden' },
    { href: '/#features', label: 'Three AI models', hint: 'GPT-4o, Gemini, and Claude' },
    { href: '/#features', label: 'Screenshot to answer', hint: 'Snap your screen, get the answer' },
    { href: '/#features', label: 'Beats every proctor', hint: 'LockDown Browser, Respondus, and more' },
  ],
  resources: [
    { href: '/docs/install', label: 'Install guide', hint: 'Ready in a minute' },
    { href: '/changelog', label: 'Changelog', hint: 'What shipped' },
    { href: '/download', label: 'Download', hint: 'Get the Mac app' },
    { href: '/pricing', label: 'Pricing', hint: 'Monthly plans' },
    { href: '/support', label: 'Support', hint: 'Get help fast' },
  ],
} as const
