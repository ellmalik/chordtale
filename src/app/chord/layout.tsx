import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Daftar Chord Gitar & Lirik Lagu | Chordtale',
  description:
    'Kumpulan chord gitar dan lirik lagu Indonesia serta mancanegara terlengkap. Cari chord lagu favoritmu dengan mudah, lengkap dengan transpose dan diagram kunci.',
  alternates: { canonical: '/chord' },
}

export default function ChordLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
