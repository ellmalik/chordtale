import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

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
    console.log('Current user (artists import):', user)
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    console.log('Received data (artists import):', data)
    const { artists } = data

    const importedArtists = []

    for (const artistData of artists) {
      // Check if artist already exists
      let existingArtist = await prisma.artist.findFirst({
        where: { name: { equals: artistData.name } }
      })
      
      if (existingArtist) {
        continue // Skip existing artists
      }

      // Generate unique slug
      const slugBase = generateSlug(artistData.name)
      let finalSlug = slugBase
      let counter = 1
      while (await prisma.artist.findUnique({ where: { slug: finalSlug } })) {
        finalSlug = `${slugBase}-${counter}`
        counter++
      }

      // Find or create genre if provided
      let mainGenreId = null
      if (artistData.genre) {
        let genre = await prisma.genre.findFirst({
          where: { name: { equals: artistData.genre } }
        })
        
        if (!genre) {
          const genreSlug = generateSlug(artistData.genre)
          let finalGenreSlug = genreSlug
          let genreCounter = 1
          while (await prisma.genre.findUnique({ where: { slug: finalGenreSlug } })) {
            finalGenreSlug = `${genreSlug}-${genreCounter}`
            genreCounter++
          }
          
          genre = await prisma.genre.create({
            data: {
              name: artistData.genre,
              slug: finalGenreSlug
            }
          })
        }
        
        mainGenreId = genre.id
      }

      // Create artist
      const artist = await prisma.artist.create({
        data: {
          name: artistData.name,
          slug: finalSlug,
          bio: artistData.bio || null,
          image: artistData.image || null,
          country: artistData.country || null,
          mainGenreId,
          status: 'active'
        }
      })

      importedArtists.push(artist)
    }

    return NextResponse.json({ success: true, imported: importedArtists.length })
  } catch (error) {
    console.error('Import artists error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
