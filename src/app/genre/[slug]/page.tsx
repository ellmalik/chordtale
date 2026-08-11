import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import prisma from '@/lib/db'
import GenreDetailClient from './GenreDetailClient'

const SITE_URL = 'https://chordtale.my.id'

const getGenre = cache(async (slug: string) => {
  return prisma.genre.findUnique({
    where: { slug },
    include: {
      songs: {
        where: { status: 'PUBLISHED' },
        include: { artist: { select: { name: true, slug: true } } },
        orderBy: { title: 'asc' },
      },
      _count: { select: { songs: { where: { status: 'PUBLISHED' } } } },
    },
  })
})

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const genre = await getGenre(slug)
  if (!genre) {
    return { title: 'Genre Tidak Ditemukan | Chordtale', robots: { index: false } }
  }
  const title = genre.metaTitle || `Chord Lagu Genre ${genre.name} | Chordtale`
  const description =
    genre.metaDescription ||
    genre.description ||
    `Kumpulan chord gitar dan lirik lagu bergenre ${genre.name}. Temukan lagu favoritmu dan mainkan dengan mudah.`
  return {
    title,
    description,
    alternates: { canonical: `/genre/${genre.slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      siteName: 'Chordtale',
      url: `${SITE_URL}/genre/${genre.slug}`,
    },
  }
}

export default async function GenreDetailPage({ params }: PageProps) {
  const { slug } = await params
  const genre = await getGenre(slug)
  if (!genre) notFound()
  return <GenreDetailClient initialGenre={JSON.parse(JSON.stringify(genre))} />
}
