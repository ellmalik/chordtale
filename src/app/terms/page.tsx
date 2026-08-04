import Link from 'next/link'
import { FileText, ArrowLeft } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'

export const metadata = {
  title: 'Syarat Layanan',
  description: 'Syarat dan ketentuan penggunaan ChordHub',
}

export default function TermsPage() {
  const lastUpdated = '17 Juli 2026'

  const sections = [
    {
      title: 'Penerimaan Syarat',
      content: (
        <p className="text-gray-600">
          Dengan mengakses dan menggunakan ChordHub, Anda setuju untuk terikat oleh syarat dan ketentuan yang diatur di sini. Jika Anda tidak setuju, jangan gunakan layanan kami.
        </p>
      ),
    },
    {
      title: 'Penggunaan Layanan',
      content: (
        <ul className="list-disc list-inside space-y-2 text-gray-600">
          <li>Gunakan layanan hanya untuk tujuan pribadi dan non-komersial.</li>
          <li>Jangan gunakan layanan untuk tujuan ilegal atau tidak diizinkan oleh hukum.</li>
          <li>Jangan mengganggu atau merusak layanan atau server kami.</li>
          <li>Jangan mencoba mengakses area yang tidak dimaksudkan untuk Anda.</li>
        </ul>
      ),
    },
    {
      title: 'Hak Cipta',
      content: (
        <p className="text-gray-600">
          Semua konten di ChordHub, termasuk teks, gambar, dan diagram chord, dan lainnya, dilindungi oleh hak cipta. Anda tidak boleh mendistribusikan, memodifikasi, atau menjual konten kami tanpa izin.
        </p>
      ),
    },
    {
      title: 'Akun Pengguna',
      content: (
        <p className="text-gray-600">
          Anda bertanggung jawab untuk menjaga keamanan akun Anda dan semua aktivitas yang terjadi di bawah akun Anda. Segera laporkan jika ada penggunaan tidak sah.
        </p>
      ),
    },
    {
      title: 'Penghentian Layanan',
      content: (
        <p className="text-gray-600">
          Kami berhak untuk menghentikan atau menangguhkan akses Anda ke layanan kami kapan saja dan tanpa pemberitahuan sebelumnya, jika Anda melanggar syarat dan ketentuan ini.
        </p>
      ),
    },
    {
      title: 'Perubahan Syarat',
      content: (
        <p className="text-gray-600">
          Kami dapat mengubah syarat dan ketentuan ini kapan saja. Perubahan akan berlaku segera setelah dipublikasikan di halaman ini.
        </p>
      ),
    },
  ]

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      <section className="py-16 container mx-auto px-4">
        <Breadcrumbs items={[{ label: 'Syarat Layanan' }]} className="mb-8" />
        <Link href="/" className="inline-flex items-center gap-2 text-[#186F65] hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#186F65]/10 text-[#186F65] rounded-full text-sm font-medium mb-6">
            <FileText className="w-4 w-4" />
            Syarat Layanan
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Syarat & <span className="text-[#186F65]">Ketentuan</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Baca syarat dan ketentuan penggunaan layanan ChordHub dengan seksama.
          </p>
          <p className="text-sm text-gray-500 mt-4">Terakhir diperbarui: {lastUpdated}</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {sections.map((section, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-gray-200 p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">{section.title}</h2>
            <div>{section.content}</div>
          </div>
          ))}

          <div className="bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-2xl p-8 text-center text-white">
            <h2 className="text-xl font-semibold mb-4">Ada Pertanyaan?</h2>
            <p className="text-white/90 mb-6">
              Jika Anda memiliki pertanyaan tentang syarat layanan ini, jangan ragu menghubungi kami.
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
