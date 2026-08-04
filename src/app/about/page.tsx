import Link from 'next/link'
import { Music2, Users, Star, Zap, ArrowLeft } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'

export const metadata = {
  title: 'Tentang Kami',
  description: 'Kenali ChordTale lebih dekat',
}

export default function AboutPage() {
  const features = [
    {
      icon: <Music2 className="h-8 w-8" />,
      title: 'Koleksi Chord Lengkap',
      description: 'Ribuan chord lagu dari berbagai genre dan negara, selalu diperbarui secara berkala.',
    },
    {
      icon: <Star className="h-8 w-8" />,
      title: 'Diagram Visual',
      description: 'Ilustrasi diagram chord untuk gitar, ukulele, dan piano yang jelas dan mudah dipahami.',
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: 'Komunitas Musisi',
      description: 'Bagikan dan temukan chord favoritmu bersama komunitas pecinta musik Indonesia.',
    },
    {
      icon: <Zap className="h-8 w-8" />,
      title: 'Pencarian Cepat',
      description: 'Temukan chord yang kamu cari dengan mudah melalui fitur pencarian yang cepat dan akurat.',
    },
  ]

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      <section className="py-16 container mx-auto px-4">
        <Breadcrumbs items={[{ label: 'Tentang Kami' }]} className="mb-8" />
        <Link href="/" className="inline-flex items-center gap-2 text-[#186F65] hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#186F65]/10 text-[#186F65] rounded-full text-sm font-medium mb-6">
            <Music2 className="w-4 h-4" />
            Tentang Kami
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Cerita di Balik <span className="text-[#186F65]">ChordTale</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Platform yang dibuat untuk memudahkan setiap orang belajar dan bermain musik, satu chord demi satu chord.
          </p>
        </div>

        <div className="bg-white rounded-3xl border border-gray-200 p-8 md:p-12 mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Siapa Kami?</h2>
          <div className="space-y-4 text-gray-600">
            <p>
              ChordTale adalah platform yang didedikasikan untuk para pecinta musik, khususnya gitaris, ukulele player, dan pianis pemula maupun profesional. Kami percaya bahwa setiap orang berhak belajar musik dengan mudah dan terjangkau.
            </p>
            <p>
              Berawal dari sebuah hobby, ChordTale tumbuh menjadi koleksi chord lagu terlengkap di Indonesia, dengan ribuan chord dari berbagai genre, artis, dan era musik.
            </p>
            <p>
              Kami berkomitmen untuk terus memperbarui dan meningkatkan layanan kami, agar ChordTale selalu menjadi teman setia bagi setiap musisi Indonesia dalam belajar dan berkarya.
            </p>
          </div>
        </div>

        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 text-center mb-10">Apa Yang Kami Tawarkan?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-gray-200 hover:border-[#186F65]/30 transition-all">
                <div className="text-[#186F65] mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-3xl p-8 md:p-12 text-center text-white">
          <h2 className="text-2xl font-bold mb-4">Bergabunglah Bersama Kami!</h2>
          <p className="text-white/90 mb-6 max-w-xl mx-auto">
            Temukan ribuan chord favoritmu dan mulai bermain musik hari ini juga!
          </p>
          <Link href="/chord" className="inline-flex items-center gap-2 bg-white text-[#186F65] px-8 py-3 rounded-full font-medium hover:bg-gray-100 transition-colors">
            Jelajahi Chord
          </Link>
        </div>
      </section>
    </div>
  )
}
