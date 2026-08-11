import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { SongStatus } from '@prisma/client'
import { extractFirstChord } from '@/lib/chord-extract'
import { pingIndexNow, songUrl } from '@/lib/indexnow'

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    console.log('Current user:', user)
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    console.log('Received data:', data)
    const { chords, publishOption, scheduledAt } = data

    const importedChords = []
    const publishedUrls: string[] = []

    for (const chord of chords) {
      // Find or create artist
      let artist = await prisma.artist.findFirst({
        where: { name: { equals: chord.artist } }
      })
      
      if (!artist) {
        const artistSlug = generateSlug(chord.artist)
        let finalArtistSlug = artistSlug
        let counter = 1
        while (await prisma.artist.findUnique({ where: { slug: finalArtistSlug } })) {
          finalArtistSlug = `${artistSlug}-${counter}`
          counter++
        }
        
        artist = await prisma.artist.create({
          data: {
            name: chord.artist,
            slug: finalArtistSlug,
            status: 'active'
          }
        })
      }

      // Find or create genre if provided
      let genreId = null
      if (chord.genre) {
        let genre = await prisma.genre.findFirst({
          where: { name: { equals: chord.genre } }
        })
        
        if (!genre) {
          const genreSlug = generateSlug(chord.genre)
          let finalGenreSlug = genreSlug
          let counter = 1
          while (await prisma.genre.findUnique({ where: { slug: finalGenreSlug } })) {
            finalGenreSlug = `${genreSlug}-${counter}`
            counter++
          }
          
          genre = await prisma.genre.create({
            data: {
              name: chord.genre,
              slug: finalGenreSlug
            }
          })
        }
        
        genreId = genre.id
      }

      // Create song
      let slug = generateSlug(chord.title)
      let finalSlug = slug
      let counter = 1
      while (await prisma.song.findUnique({ where: { slug: finalSlug } })) {
        finalSlug = `${slug}-${counter}`
        counter++
      }

      const songData: any = {
        title: chord.title,
        slug: finalSlug,
        artistId: artist.id,
        genreId,
        originalKey: chord.originalKey || extractFirstChord(chord.content) || null,
        chordContent: chord.content,
        status: publishOption === 'publish' ? SongStatus.PUBLISHED : SongStatus.DRAFT,
        isTrending: false,
        isFeatured: false,
        viewCount: 0,
        createdById: user.id,
        updatedById: user.id,
        scheduledAt: publishOption === 'schedule' ? new Date(scheduledAt) : null
      }
      
      // Handle capo and difficulty correctly (convert to number if needed)
      if (chord.capo !== undefined && chord.capo !== null && chord.capo !== '') {
        songData.capo = typeof chord.capo === 'string' ? parseInt(chord.capo) : chord.capo
      }
      if (chord.difficulty) {
        songData.difficulty = chord.difficulty
      }
      
      console.log('Creating song with data:', songData)
      const song = await prisma.song.create({
        data: songData
      })

      importedChords.push(song)

      // Kumpulkan URL lagu yang langsung di-publish (untuk IndexNow)
      if (publishOption === 'publish') {
        publishedUrls.push(songUrl(artist.slug, song.slug))
      }
    }

    // Auto-ping IndexNow untuk semua lagu hasil import yang langsung di-publish
    if (publishedUrls.length > 0) {
      pingIndexNow(publishedUrls)
    }

    return NextResponse.json({ success: true, imported: importedChords.length })
  } catch (error) {
    console.error('Import chords error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
