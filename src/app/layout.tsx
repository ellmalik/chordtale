import type { Metadata } from "next";
import Script from 'next/script'
import "./globals.css";
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { getPublicSiteSettings } from '@/lib/site-settings'
import HeartbeatPing from '@/components/heartbeat-ping'
import CanonicalTag from '@/components/CanonicalTag'

const GA_MEASUREMENT_ID = 'G-7X4MFBRWJX'

export async function generateMetadata(): Promise<Metadata> {
  const { siteTitle, siteDescription } = await getPublicSiteSettings()

  const title = `${siteTitle} - Kumpulan Chord Lagu Terlengkap`
  const description = siteDescription

  return {
    metadataBase: new URL('https://chordtale.my.id'),
    title,
    description,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      type: 'website',
      siteName: siteTitle,
      title,
      description,
      url: 'https://chordtale.my.id/',
      images: [
        {
          url: 'https://chordtale.my.id/hero-music-studio.jpg',
          width: 1200,
          height: 630,
          alt: siteTitle,
        },
      ],
      locale: 'id_ID',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://chordtale.my.id/hero-music-studio.jpg'],
    },
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>
        {/* Google Analytics 4 */}
        <Script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <CanonicalTag />
        <HeartbeatPing />
        <div className="min-h-screen flex flex-col">
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
