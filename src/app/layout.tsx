import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { getPublicSiteSettings } from '@/lib/site-settings'
import HeartbeatPing from '@/components/heartbeat-ping'

export async function generateMetadata(): Promise<Metadata> {
  const { siteTitle, siteDescription } = await getPublicSiteSettings()

  return {
    title: `${siteTitle} - Kumpulan Chord Lagu Terlengkap`,
    description: siteDescription,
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
