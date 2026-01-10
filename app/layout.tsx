import type { Metadata } from 'next'
import './globals.css'
import ConditionalLayout from '@/components/ConditionalLayout'
import { ThemeProvider } from '@/components/ThemeProvider'
import { AuthProvider } from '@/lib/supabase/auth'
import Script from 'next/script'
import { Suspense } from 'react'
import { generateMetadata as generateSEOMetadata, generateStructuredData } from '@/lib/seo'
import GoogleAnalytics from '@/components/GoogleAnalytics'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-plus-jakarta' })

export const metadata: Metadata = {
  ...generateSEOMetadata({
    title: 'Coasted Code – #1 AI School in Ghana for Kids | Coding & Robotics Education',
    description: 'Ghana\'s leading AI, robotics & coding school for kids aged 6-17. First AI school in Ghana offering live online classes, in-person labs, and cutting-edge technology education. Enroll your child today!',
    keywords: [
      'AI school Ghana',
      'first AI school Ghana',
      'AI school for kids Ghana',
      'coding school Ghana',
      'programming for kids Ghana',
      'robotics school Ghana',
      'STEM education Ghana',
      'AI education Ghana',
      'coding for kids Ghana',
      'best AI school Ghana',
      'top coding school Ghana',
      'AI school Accra',
      'coding school Accra',
      'robotics for kids Ghana',
      'technology education Ghana'
    ],
  }),
  manifest: '/manifest.json',
  icons: {
    icon: '/icon.svg',
    apple: '/logo1.png',
  },
  other: {
    'msapplication-TileColor': '#3b82f6',
    'theme-color': '#3b82f6',
  },
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#3b82f6',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationStructuredData = generateStructuredData({
    type: 'EducationalOrganization',
    data: {}
  })

  const websiteStructuredData = generateStructuredData({
    type: 'WebSite',
    data: {}
  })

  return (
    <html lang="en">
      <head>
        {/* Preload critical resources */}
        <link rel="preload" href="/icon.svg" as="image" type="image/svg+xml" />
        <link rel="preload" href="/logo1.png" as="image" type="image/png" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationStructuredData),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteStructuredData),
          }}
        />
      </head>
      <body suppressHydrationWarning className={`${inter.variable} ${plusJakartaSans.variable} ${inter.className} antialiased`}>
        {/* Google Analytics */}
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <Suspense fallback={null}>
            <GoogleAnalytics measurementId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
          </Suspense>
        )}

        <ThemeProvider>
          <AuthProvider>
            <ConditionalLayout>
              {children}
            </ConditionalLayout>
          </AuthProvider>
        </ThemeProvider>
        <Script
          src="https://js.paystack.co/v1/inline.js"
          strategy="lazyOnload"
        />
      </body>

      {/* Vercel Analytics - Must be outside body tag for Next.js 16 */}
      <Analytics />
      <SpeedInsights />
    </html>
  )
}
