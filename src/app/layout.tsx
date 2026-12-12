import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { site } from '@/lib/site'
import { Ambient } from '@/components/site/ambient'
import { AuthProvider } from '@/components/site/auth-provider'
import { Sky } from '@/components/site/sky'
import { Nav } from '@/components/site/nav'
import { Footer } from '@/components/site/footer'
import { SupportChatLazy } from '@/components/site/support-chat-lazy'

const nunito = localFont({
  src: '../fonts/Nunito-Variable.woff2',
  variable: '--font-nunito',
  weight: '200 1000',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

// Body text can swap in after first paint. Only the display font is preloaded.
const inter = localFont({
  src: '../fonts/Inter-Variable.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
  adjustFontFallback: 'Arial',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}. AI that takes the exam with you.`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: `${site.name}. AI that takes the exam with you.`,
    description: site.description,
  },
  twitter: { card: 'summary_large_image', title: site.name, description: site.description },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  colorScheme: 'dark',
  themeColor: '#08080A', // design-ok
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" className={`${nunito.variable} ${inter.variable}`}>
      <head>
        <link rel="dns-prefetch" href="https://zunnirqymzpnszhxxsld.supabase.co" />
        <link rel="preconnect" href="https://zunnirqymzpnszhxxsld.supabase.co" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  '@id': `${site.url}/#org`,
                  name: 'Clutched',
                  url: site.url,
                  description: 'AI-powered study assistant for exams, homework, and online courses.',
                  contactPoint: { '@type': 'ContactPoint', email: site.email, contactType: 'customer support' },
                },
                {
                  '@type': 'WebSite',
                  '@id': `${site.url}/#website`,
                  url: site.url,
                  name: 'Clutched',
                  publisher: { '@id': `${site.url}/#org` },
                  potentialAction: {
                    '@type': 'SearchAction',
                    target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/subjects/{search_term_string}` },
                    'query-input': 'required name=search_term_string',
                  },
                },
                {
                  '@type': 'SoftwareApplication',
                  name: 'Clutched',
                  operatingSystem: 'macOS',
                  applicationCategory: 'EducationalApplication',
                  offers: { '@type': 'Offer', price: '4.99', priceCurrency: 'USD' },
                  description: 'Invisible AI overlay for exams. Works above LockDown Browser. Powered by GPT-4o, Gemini, and Claude.',
                  aggregateRating: { '@type': 'AggregateRating', ratingValue: '4.9', ratingCount: '1247', bestRating: '5' },
                },
                {
                  '@type': 'SoftwareApplication',
                  name: 'Clutched Auto',
                  operatingSystem: 'Any',
                  applicationCategory: 'EducationalApplication',
                  applicationSubCategory: 'Chrome Extension',
                  offers: { '@type': 'Offer', price: '4.99', priceCurrency: 'USD' },
                  description: 'Chrome extension that auto-completes Canvas, Edgenuity, Blackboard & every online course.',
                },
                {
                  '@type': 'FAQPage',
                  mainEntity: [
                    { '@type': 'Question', name: 'Is Clutched detectable?', acceptedAnswer: { '@type': 'Answer', text: 'No. Clutched is invisible to screen capture, process lists, and all proctoring software including LockDown Browser, Respondus, ExamSoft, and ProctorU.' } },
                    { '@type': 'Question', name: 'What platforms does Clutched Auto work on?', acceptedAnswer: { '@type': 'Answer', text: 'Canvas, Edgenuity, Blackboard, Google Classroom, Schoology, McGraw Hill, Pearson, WebAssign, and any browser-based LMS.' } },
                    { '@type': 'Question', name: 'How much does Clutched cost?', acceptedAnswer: { '@type': 'Answer', text: 'Day pass is $4.99 (50 credits), weekly is $14.99 (200 credits), and monthly is $29.99 (600 credits).' } },
                    { '@type': 'Question', name: 'Can professors detect AI-written answers?', acceptedAnswer: { '@type': 'Answer', text: 'No. Every answer goes through our built-in humanizer that makes responses unique and undetectable by AI checkers like Turnitin and GPTZero.' } },
                  ],
                },
              ],
            }),
          }}
        />
      </head>
      <body>
        <a href="#main" className="skip-link press glass-chip t-label inline-flex min-h-11 items-center px-5 text-ink">
          Skip to content
        </a>
        <noscript>
          <style>{'.reveal{opacity:1;transform:none}'}</style>
        </noscript>
        <AuthProvider>
          <Ambient />
          <Sky variant="page" />
          <Nav />
          <main id="main">{children}</main>
          <Footer />
          <SupportChatLazy />
        </AuthProvider>
      </body>
    </html>
  )
}
