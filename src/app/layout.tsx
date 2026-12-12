import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { site } from '@/lib/site'
import dynamic from 'next/dynamic'
import { Ambient } from '@/components/site/ambient'
import { AuthProvider } from '@/components/site/auth-provider'
import { Sky } from '@/components/site/sky'
import { Nav } from '@/components/site/nav'
import { Footer } from '@/components/site/footer'

const SupportChat = dynamic(() => import('@/components/site/support-chat').then((m) => m.SupportChat), { ssr: false })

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
          <SupportChat />
        </AuthProvider>
      </body>
    </html>
  )
}
