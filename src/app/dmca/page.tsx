import Link from 'next/link'
import { ShieldAlert, ArrowLeft, FileSearch, AlertTriangle } from 'lucide-react'
import Breadcrumbs from '@/components/Breadcrumbs'

export const metadata = {
  title: 'DMCA',
  description: 'Kebijakan Digital Millennium Copyright Act',
}

export default function DmcaPage() {
  const lastUpdated = '17 Juli 2026'

  return (
    <div className="min-h-screen bg-[#F6F4F0]">
      <section className="py-16 container mx-auto px-4">
        <Breadcrumbs items={[{ label: 'DMCA' }]} className="mb-8" />
        <Link href="/" className="inline-flex items-center gap-2 text-[#186F65] hover:underline mb-8">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Beranda
        </Link>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#186F65]/10 text-[#186F65] rounded-full text-sm font-medium mb-6">
            <ShieldAlert className="w-4 h-4" />
            DMCA
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Kebijakan <span className="text-[#186F65]">DMCA</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Kami menghormati hak cipta dan siap menindaklanjuti pemberitahuan pelanggaran hak cipta sesuai dengan DMCA.
          </p>
          <p className="text-sm text-gray-500 mt-4">Terakhir diperbarui: {lastUpdated}</p>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="h-6 w-6 text-[#186F65]" />
              <h2 className="text-xl font-semibold text-gray-900">Pemberitahuan Pelanggaran Hak Cipta</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Jika Anda yakin bahwa karya Anda yang dilindungi hak cipta telah disalin di platform kami dengan cara yang melanggar hak cipta, silakan kirimkan pemberitahuan kepada kami yang berisi informasi berikut:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-600 ml-4">
              <li>Tanda tangan fisik atau elektronik dari orang yang berwenang mewakili pemilik hak cipta.</li>
              <li>Deskripsi karya yang dilindungi hak cipta yang Anda klaim telah dilanggar.</li>
              <li>Deskripsi materi yang Anda klaim melanggar dan lokasinya di platform kami.</li>
              <li>Informasi kontak Anda, seperti alamat, nomor telepon, dan alamat email.</li>
              <li>Pernyataan bahwa Anda percaya bahwa penggunaan materi tidak diizinkan oleh pemilik hak cipta, agennya, atau hukum.</li>
              <li>Pernyataan di bawah sumpah bahwa informasi di pemberitahuan Anda akurat dan Anda adalah pemilik hak cipta atau berwenang mewakili pemilik hak cipta.</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <div className="flex items-center gap-3 mb-4">
              <FileSearch className="h-6 w-6 text-[#186F65]" />
              <h2 className="text-xl font-semibold text-gray-900">Pengajuan Pemberitahuan</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Kirimkan pemberitahuan Anda ke alamat email berikut:
            </p>
            <p className="text-lg font-medium text-[#186F65]">admin@chordtale.my.id</p>
          </div>

          <div className="bg-gradient-to-br from-[#186F65] to-[#0f4c44] rounded-2xl p-8 text-center text-white">
            <h2 className="text-xl font-semibold mb-4">Butuh Bantuan?</h2>
            <p className="text-white/90 mb-6">
              Jika Anda memiliki pertanyaan lebih lanjut tentang kebijakan DMCA kami, jangan ragu menghubungi kami.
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
