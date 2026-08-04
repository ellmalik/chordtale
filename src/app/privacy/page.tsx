import Link from 'next/link'
import { Shield, ArrowLeft, User, Lock, Eye } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'

export const metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi pengguna ChordHub',
}

export default function PrivacyPage() {
  const lastUpdated = '17 Juli 2026'

  const sections = [
    {
      title: 'Informasi Yang Kami Kumpulkan',
      icon: <User className="h-6 w-6" />,
      content: (
        <ul className="list-disc list-inside space-y-2 text-gray-600">
          <li>Informasi pribadi seperti nama dan alamat email yang kamu berikan saat mendaftar.</li>
          <li>Data penggunaan seperti riwayat pencarian dan chord yang kamu akses.</li>
          <li>Informasi teknis seperti alamat IP, jenis browser, dan sistem operasi.</li>
        </ul>
      ),
    },
    {
      title: 'Bagaimana Kami Menggunakan Informasi Anda',
      icon: <Eye className="h-6 w-6" />,
      content: (
        <ul className="list-disc list-inside space-y-2 text-gray-600">
          <li>Untuk menyediakan dan meningkatkan layanan kami.</li>
          <li>Untuk mengirimkan update dan informasi penting tentang layanan.</li>
          <li>Untuk mempersonalisasi pengalaman pengguna di platform kami.</li>
          <li>Untuk analisis dan penelitian demi peningkatan layanan.</li>
        </ul>
      ),
    },
    {
      title: 'Keamanan Data',
      icon: <Lock className="h-6 w-6" />,
      content: (
        <p className="text-gray-600">
          Kami mengambil langkah-langkah keamanan yang wajar untuk melindungi informasi pribadi Anda dari akses yang tidak sah. Namun, tidak ada metode transmisi data melalui internet atau penyimpanan elektronik yang 100% aman, sehingga kami tidak dapat menjamin keamanan absolut.
        </p>
      ),
    },
    {
      title: 'Cookies',
      icon: <Shield className="h-6 w-6" />,
      content: (
        <p className="text-gray-600">
          Kami menggunakan cookies untuk meningkatkan pengalaman pengguna. Cookies adalah file kecil yang disimpan di perangkat Anda dan membantu kami mengingat preferensi Anda serta memahami bagaimana Anda berinteraksi dengan layanan kami.
        </p>
      ),
    },
    {
      title: 'Pengungkapan Informasi',
      icon: <Shield className="h-6 w-6" />,
      content: (
        <p className="text-gray-600">
          Kami tidak menjual, memperdagangkan, atau mentransfer informasi pribadi Anda kepada pihak ketiga tanpa persetujuan Anda, kecuali jika diwajibkan oleh hukum atau untuk melindungi hak dan keamanan kami dan pengguna lain.
        </p>
      ),
    },
    {
      title: 'Perubahan Kebijakan',
      icon: <Shield className="h-6 w-6" />,
      content: (
        <p className="text-gray-600">
          Kami dapat memperbarui kebijakan privasi ini dari waktu ke waktu. Perubahan akan diumumkan di halaman ini dan berlaku segera setelah dipublikasikan. Kami menganjurkan Anda untuk memeriksa halaman ini secara berkala.
        </p>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      <section className="py-16 container mx-auto px-4">
        <Breadcrumbs items={[{ label: 'Kebijakan Privasi' }]} className="mb-8" />
        <Link href="/" className="inline-flex items-center gap-2 text-[#186F65] hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#186F65]/10 text-[#186F65] rounded-full text-sm font-medium mb-6">
            <Shield className="w-4 h-4" />
            Kebijakan Privasi
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Kebijakan <span className="text-[#186F65]">Privasi</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Kami menghargai privasi Anda dan berkomitmen untuk melindungi data pribadi Anda.
          </p>
          <p className="text-sm text-gray-500 mt-4">Terakhir diperbarui: {lastUpdated}</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-8">
          {sections.map((section, idx) => (
            <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-[#186F65]">{section.icon}</div>
                <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
              </div>
              <div>{section.content}</div>
            </div>
          ))}

          <div className="bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-2xl p-8 text-center text-white">
            <h2 className="text-xl font-semibold mb-4">Pertanyaan?</h2>
            <p className="text-white/90 mb-6">
              Jika Anda memiliki pertanyaan tentang kebijakan privasi kami, silakan hubungi kami.
            </p>
            <Link href="/contact" className="inline-flex items-center gap-2 bg-white text-[#186F65] px-6 py-3 rounded-full font-medium hover:bg-gray-100 transition-colors">
              Hubungi Kami
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
