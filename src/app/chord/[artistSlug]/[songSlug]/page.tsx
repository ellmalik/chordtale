import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { cache } from 'react'
import { SongStatus } from '@prisma/client'
import prisma from '@/lib/db'
import ChordDetailClient from './ChordDetailClient'

const SITE_URL = 'https://chordtale.my.id'

const getSong = cache(async (songSlug: string) => {
  return prisma.song.findUnique({
    where: { slug: songSlug },
    include: { artist: true, album: true, genre: true },
  })
})

const getRelatedSongs = cache(async (songId: number, artistId: number, status: SongStatus) => {
  return prisma.song.findMany({
    where: { artistId, id: { not: songId }, status },
    take: 5,
    include: { artist: { select: { name: true, slug: true } } },
  })
})

interface PageProps {
  params: Promise<{ artistSlug: string; songSlug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { artistSlug, songSlug } = await params
  const song = await getSong(songSlug)
  if (!song) {
    return { title: 'Chord Tidak Ditemukan | Chordtale', robots: { index: false } }
  }
  const artistName = song.artist?.name || 'Unknown Artist'
  const canonicalPath = `/chord/${song.artist?.slug || artistSlug}/${song.slug}`
  const title = song.metaTitle || `Chord ${song.title} - ${artistName} | Chordtale`
  const description =
    song.metaDescription ||
    song.description ||
    `Kunci gitar dan lirik lagu ${song.title} oleh ${artistName}. Lengkap dengan transpose, auto-scroll, dan diagram kunci.`
  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'id_ID',
      siteName: 'Chordtale',
      url: `${SITE_URL}${canonicalPath}`,
    },
  }
}

export default async function ChordDetailPage({ params }: PageProps) {
  const { artistSlug, songSlug } = await params
  const song = await getSong(songSlug)
  if (!song) notFound()

  // Soft-404 fix: slug artis tidak cocok -> 301 ke URL kanonikal
  if (song.artist) {
    if (song.artist.slug !== artistSlug) {
      permanentRedirect(`/chord/${song.artist.slug}/${song.slug}`)
    }
  } else if (artistSlug !== 'unknown') {
    permanentRedirect(`/chord/unknown/${song.slug}`)
  }

  const relatedSongs = await getRelatedSongs(song.id, song.artistId, song.status)

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'MusicRecording',
    name: song.title,
    url: `${SITE_URL}/chord/${song.artist?.slug || 'unknown'}/${song.slug}`,
    ...(song.artist
      ? {
          byArtist: {
            '@type': 'MusicGroup',
            name: song.artist.name,
            url: `${SITE_URL}/artis/${song.artist.slug}`,
          },
        }
      : {}),
    ...(song.genre ? { genre: song.genre.name } : {}),
    ...(song.description ? { description: song.description } : {}),
    ...(song.releaseYear ? { datePublished: String(song.releaseYear) } : {}),
    inLanguage: 'id',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <ChordDetailClient
        initialSong={JSON.parse(JSON.stringify(song))}
        initialRelatedSongs={JSON.parse(JSON.stringify(relatedSongs))}
      />
    </>
  )
}
