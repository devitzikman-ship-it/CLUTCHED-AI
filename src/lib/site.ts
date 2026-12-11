export const site = {
  name: 'Clutched AI',
  tagline: 'Your AI, for exam season.',
  description:
    'Clutched AI is the Mac app that gets you ready for exam day. Practice exams, instant explanations and drills that find your gaps.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://clutched-ai.vercel.app',
  email: 'support@clutched.ai',
  version: '1.4.0',
  dmgSize: '86 MB',
  minMacOS: '13 Ventura',
} as const

export const nav = {
  product: [
    { href: '/#features', label: 'Practice exams', hint: 'Real pacing, instant scores' },
    { href: '/#features', label: 'Explanations', hint: 'Every miss, broken down' },
    { href: '/#features', label: 'Weak spot drills', hint: 'Fix gaps fast' },
    { href: '/#features', label: 'Flashcards', hint: 'Built from your notes' },
  ],
  resources: [
    { href: '/docs/install', label: 'Install guide', hint: 'Ready in a minute' },
    { href: '/changelog', label: 'Changelog', hint: 'What shipped' },
    { href: '/download', label: 'Download', hint: 'Get the Mac app' },
    { href: '/credits', label: 'Buy Credits', hint: 'Pay per question' },
    { href: '/support', label: 'Support', hint: 'Get help fast' },
  ],
} as const
