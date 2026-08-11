import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Daftar Genre Musik | Chordtale',
  description:
    'Jelajahi chord gitar dan lirik lagu berdasarkan genre musik: pop, rock, religi, dan lainnya. Temukan lagu favoritmu sesuai genre.',
  alternates: { canonical: '/genre' },
}

export default function GenreLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
