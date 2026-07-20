import Link from 'next/link'
import { Music } from 'lucide-react'
import { getPublicSiteSettings } from '@/lib/site-settings'

export async function Footer() {
  const { siteTitle, siteDescription } = await getPublicSiteSettings()

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Music className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold text-white">{siteTitle}</span>
            </div>
            <p className="text-sm text-gray-400">
              {siteDescription}
            </p>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Navigasi</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-blue-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/chord" className="hover:text-blue-400 transition-colors">
                  Daftar Chord
                </Link>
              </li>
              <li>
                <Link href="/artis" className="hover:text-blue-400 transition-colors">
                  Artis
                </Link>
              </li>
              <li>
                <Link href="/genre" className="hover:text-blue-400 transition-colors">
                  Genre
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Lainnya</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/about" className="hover:text-blue-400 transition-colors">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-blue-400 transition-colors">
                  Kontak
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-blue-400 transition-colors">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-blue-400 transition-colors">
                  Syarat Layanan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/dmca" className="hover:text-blue-400 transition-colors">
                  DMCA
                </Link>
              </li>
              <li>
                <a href="/sitemap.xml" className="hover:text-blue-400 transition-colors">
                  Sitemap
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} {siteTitle}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
