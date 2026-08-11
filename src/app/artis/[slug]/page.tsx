import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import prisma from '@/lib/db'
import ArtistDetailClient from './ArtistDetailClient'

const SITE_URL = 'https://chordtale.my.id'

const getArtist = cache(async (slug: string) => {
  return prisma.artist.findUnique({ where: { slug } })
})

const getArtistSongs = cache(async (artistId: number) => {
  return prisma.song.findMany({
    where: { artistId, status: 'PUBLISHED' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      slug: true,
      originalKey: true,
      difficulty: true,
      viewCount: true,
    },
  })
})

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const artist = await getArtist(slug)
  if (!artist) {
    return { title: 'Artis Tidak Ditemukan | Chordtale', robots: { index: false } }
  }
  const title = artist.metaTitle || `Kumpulan Chord Lagu ${artist.name} | Chordtale`
  const description =
    artist.metaDescription ||
    artist.bio ||
    `Kumpulan chord gitar dan lirik lagu-lagu ${artist.name}. Lengkap, mudah dimainkan, dan selalu diperbarui.`
  return {
    title,
    description,
    alternates: { canonical: `/artis/${artist.slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      siteName: 'Chordtale',
      url: `${SITE_URL}/artis/${artist.slug}`,
    },
  }
}

export default async function ArtistDetailPage({ params }: PageProps) {
  const { slug } = await params
  const artist = await getArtist(slug)
  if (!artist) notFound()
  const songs = await getArtistSongs(artist.id)
  return (
    <ArtistDetailClient
      initialArtist={JSON.parse(JSON.stringify(artist))}
      initialSongs={JSON.parse(JSON.stringify(songs))}
    />
  )
}
