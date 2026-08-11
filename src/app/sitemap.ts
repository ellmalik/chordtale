import type { MetadataRoute } from 'next'
import prisma from '@/lib/db'

const SITE_URL = 'https://chordtale.my.id'

// Waktu rilis revisi SEO (SSR + metadata unik, 10 Agu 2026 ~09:00 UTC).
// Semua halaman chord/artis/genre berubah konten HTML secara materiil sejak
// tanggal ini, jadi lastmod dipaksa minimal tanggal ini agar Googlebot
// merayapi ulang halaman yang sebelumnya "Crawled - currently not indexed".
const SEO_REVISION_DATE = new Date('2026-08-10T09:00:00.000Z')

// Sitemap harus selalu segar — jangan di-prerender saat build.
export const dynamic = 'force-dynamic'

function lastmod(dbDate: Date): Date {
  return dbDate > SEO_REVISION_DATE ? dbDate : SEO_REVISION_DATE
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/dmca`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.3 },
    { url: `${SITE_URL}/chord`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/artis`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE_URL}/genre`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.6 },
  ]

  // Ambil semua chord yang PUBLISHED
  const songs = await prisma.song.findMany({
    where: { status: 'PUBLISHED' },
    select: {
      slug: true,
      updatedAt: true,
      artist: { select: { slug: true } },
    },
  })

  const songPages: MetadataRoute.Sitemap = songs.map((song) => ({
    url: `${SITE_URL}/chord/${song.artist?.slug || 'unknown'}/${song.slug}`,
    lastModified: lastmod(song.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // Ambil semua artis yang punya chord PUBLISHED
  const artists = await prisma.artist.findMany({
    where: {
      songs: { some: { status: 'PUBLISHED' } },
    },
    select: { slug: true, updatedAt: true },
  })

  const artistPages: MetadataRoute.Sitemap = artists.map((artist) => ({
    url: `${SITE_URL}/artis/${artist.slug}`,
    lastModified: lastmod(artist.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  // Ambil semua genre yang punya chord PUBLISHED
  const genres = await prisma.genre.findMany({
    where: {
      songs: { some: { status: 'PUBLISHED' } },
    },
    select: { slug: true, updatedAt: true },
  })

  const genrePages: MetadataRoute.Sitemap = genres.map((genre) => ({
    url: `${SITE_URL}/genre/${genre.slug}`,
    lastModified: lastmod(genre.updatedAt),
    changeFrequency: 'weekly' as const,
    priority: 0.6,
  }))

  return [...staticPages, ...songPages, ...artistPages, ...genrePages]
}
