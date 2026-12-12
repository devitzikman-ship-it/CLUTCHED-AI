export const site = {
  name: 'Clutched',
  tagline: 'AI that takes the exam with you.',
  description:
    'Clutched is an invisible Mac overlay powered by GPT and Claude. It floats above LockDown Browser and gives you instant answers. No trace left behind.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://clutched-ai.vercel.app',
  email: 'support@clutched.ai',
  version: '1.0.0',
  dmgSize: '2.2 MB',
  minMacOS: '14 Sonoma',
} as const

export const nav = {
  product: [
    { href: '/#features', label: 'Zero trace', hint: 'Screen-capture excluded, process hidden' },
    { href: '/#features', label: 'Three AI models', hint: 'GPT-4o, Gemini, and Claude' },
    { href: '/#features', label: 'Screenshot to answer', hint: 'Snap your screen, get the answer' },
    { href: '/#features', label: 'Beats every proctor', hint: 'LockDown Browser, Respondus, and more' },
  ],
  resources: [
    { href: '/auto', label: 'Clutched Auto', hint: 'Chrome extension for homework' },
    { href: '/brain', label: 'The Brain', hint: 'Our AI knowledge base' },
    { href: '/sms', label: 'SMS Bot', hint: 'Text us your homework' },
    { href: '/compare', label: 'Compare', hint: 'See how we stack up' },
    { href: '/docs/install', label: 'Install guide', hint: 'Ready in a minute' },
    { href: '/changelog', label: 'Changelog', hint: 'What shipped' },
    { href: '/download', label: 'Download', hint: 'Get the Mac app' },
    { href: '/pricing', label: 'Pricing', hint: 'Monthly plans' },
    { href: '/signup', label: 'Sign up', hint: 'Create your account' },
  ],
} as const
