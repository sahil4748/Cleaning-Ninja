import { SITE_URL } from '@/lib/site-config'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Manrope } from 'next/font/google'
import './globals.css'
import SiteShell from '@/components/layout/SiteShell'
import { JsonLd } from '@/components/seo/JsonLd'
import { organizationSchema } from '@/lib/schema'

/*
 * Gleamio type system, loaded once for every route (self-hosted by next/font).
 * Display: Cormorant Garamond. Body: Manrope (variable axis, one file).
 * Legacy section variables (--renewal-*, --restoration-*) are aliased to these
 * in app/globals.css, so section CSS needs no font edits.
 */
const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--g-font-display',
  display: 'swap',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--g-font-body',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning',
    template: '%s | Gleamio Carpet Cleaning',
  },
  description:
    'Order, restored. Carpet, upholstery, rug, leather, tile and commercial cleaning, with selected packages and a free personalised quote.',
  manifest: '/site.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    other: [{ rel: 'mask-icon', url: '/safari-pinned-tab.svg', color: '#111E33' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_AU',
    url: SITE_URL,
    siteName: 'Gleamio Carpet Cleaning',
    title: 'Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning',
    description:
      'Order, restored. Carpet, upholstery, rug, leather, tile and commercial cleaning, with selected packages and a free personalised quote.',
    images: [
      {
        url: '/og-image-1200x630.png',
        width: 1200,
        height: 630,
        alt: 'Gleamio Carpet Cleaning',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Gleamio Carpet Cleaning — Carpet & Upholstery Cleaning',
    description:
      'Order, restored. Carpet, upholstery, rug, leather, tile and commercial cleaning, with selected packages and a free personalised quote.',
    images: ['/og-image-1200x630.png'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#111E33',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en-AU" className={`${display.variable} ${body.variable}`}>
      <body className="bg-paper text-ink font-body antialiased">
        <JsonLd data={organizationSchema()} />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
