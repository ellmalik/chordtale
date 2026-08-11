import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Daftar Artis & Band | Chordtale',
  description:
    'Direktori artis dan band dengan kumpulan chord gitar lagu-lagu terbaiknya. Jelajahi chord lagu dari artis favoritmu.',
  alternates: { canonical: '/artis' },
}

export default function ArtisLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
