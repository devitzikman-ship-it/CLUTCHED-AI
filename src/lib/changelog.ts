export type ChangeTag = 'New' | 'Improved' | 'Fixed'

export type Release = {
  version: string
  date: string
  title: string
  summary: string
  changes: readonly { tag: ChangeTag; text: string }[]
}

export const releases: readonly Release[] = [
  {
    version: '1.4.0',
    date: '2026-12-03',
    title: 'Exam Day mode',
    summary: 'A calm countdown for the last 48 hours before your exam.',
    changes: [
      { tag: 'New', text: 'Exam Day mode paces your final review hour by hour.' },
      { tag: 'New', text: 'Share a score card after any practice exam.' },
      { tag: 'Improved', text: 'Explanations show up faster on long questions.' },
      { tag: 'Fixed', text: 'The practice timer no longer pauses when your Mac sleeps.' },
    ],
  },
  {
    version: '1.3.2',
    date: '2026-11-19',
    title: 'Sign in and sync fixes',
    summary: 'Small fixes that make keys and flashcards behave.',
    changes: [
      { tag: 'Fixed', text: 'Key activation now retries on slow networks.' },
      { tag: 'Fixed', text: 'Flashcards sync right after you sign in.' },
      { tag: 'Improved', text: 'The code screen accepts a pasted six digit code.' },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-05',
    title: 'Weak spot drills',
    summary: 'Clutch now finds the topics holding your score down.',
    changes: [
      { tag: 'New', text: 'Weak spot drills target the topics you miss most.' },
      { tag: 'New', text: 'A topic heatmap shows where you stand at a glance.' },
      { tag: 'Improved', text: 'Practice exams remember exactly where you stopped.' },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-10-14',
    title: 'Flashcards from your notes',
    summary: 'Drop in a PDF or slides and get a deck.',
    changes: [
      { tag: 'New', text: 'Turn a PDF or slide deck into flashcards.' },
      { tag: 'Improved', text: 'Dark mode now matches the rest of macOS.' },
      { tag: 'Fixed', text: 'Long answers no longer get cut off in review.' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-09-22',
    title: 'One key, two Macs',
    summary: 'Use your key on a laptop and a desktop.',
    changes: [
      { tag: 'New', text: 'One key now works on two Macs.' },
      { tag: 'New', text: 'Manage your Macs from the Account page.' },
      { tag: 'Fixed', text: 'The countdown now matches your local time zone.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-09-02',
    title: 'Hello, Clutched',
    summary: 'The first release.',
    changes: [
      { tag: 'New', text: 'Practice exams with real pacing and instant scores.' },
      { tag: 'New', text: 'Explanations for every answer you miss.' },
      { tag: 'New', text: 'A shortcut that opens Clutch from anywhere.' },
    ],
  },
]

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${iso}T00:00:00Z`),
  )
}
