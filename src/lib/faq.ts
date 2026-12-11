export type FaqItem = { id: string; q: string; a: string }

export const faq: readonly FaqItem[] = [
  {
    id: 'install',
    q: 'How do I install it?',
    a: 'Download the .dmg and open it. Drag Clutched AI into Applications. Then launch it from there. It takes under a minute.',
  },
  {
    id: 'macs',
    q: 'Which Macs does it run on?',
    a: 'Any Mac on macOS 13 Ventura or newer. Apple silicon and Intel both work. You need about 300 MB of free space.',
  },
  {
    id: 'credits',
    q: 'What are credits?',
    a: 'Credits are how you pay for AI questions. Fast mode costs 1 credit per question. Smart mode costs 3. Buy a pack, use them whenever you want. They never expire.',
  },
  {
    id: 'refunds',
    q: 'How do refunds work?',
    a: 'Email us within 7 days of buying. We refund the full amount, no questions asked.',
  },
  {
    id: 'rules',
    q: 'Does it work with LockDown Browser?',
    a: 'Yes. Clutched AI floats above LockDown Browser as an invisible overlay. It is screen-capture excluded, so proctoring software cannot see it.',
  },
  {
    id: 'devices',
    q: 'How many Macs can I use?',
    a: 'Sign in on up to two Macs with the same account. Your credits and history sync between them.',
  },
  {
    id: 'expire',
    q: 'Do credits expire?',
    a: 'No. Your credits stay on your account forever. Use them this semester or next year. Buy more anytime.',
  },
  {
    id: 'modes',
    q: 'What is the difference between Fast and Smart?',
    a: 'Fast mode uses a lighter AI model. It is quicker and costs 1 credit. Smart mode uses a more powerful model for deeper, more detailed answers and costs 3 credits. Switch between them mid-exam.',
  },
]
