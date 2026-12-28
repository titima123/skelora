import { Analytics } from '@vercel/analytics/next'
import { Geist, Sora } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
})

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
})

const siteDescription =
  'Explore a real 3D human skeleton in 360°. Rotate, zoom, search and select individual bones to study their location, function and anatomy.'

export const metadata: Metadata = {
  title: 'OSTEON — Interactive 3D Human Skeleton Atlas',
  description: siteDescription,
  applicationName: 'OSTEON Anatomy Explorer',
  generator: 'v0.app',
  keywords: ['human skeleton', '3D anatomy', 'interactive anatomy', 'bones', 'medical atlas', 'osteology'],
  openGraph: {
    title: 'OSTEON — Interactive 3D Human Skeleton Atlas',
    description: siteDescription,
    type: 'website',
    siteName: 'OSTEON',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OSTEON — Interactive 3D Human Skeleton Atlas',
    description: siteDescription,
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#050608',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${sora.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
