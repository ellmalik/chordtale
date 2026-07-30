import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type') || 'songs'

    let items: any[] = []

    switch (type) {
      case 'songs':
        items = await prisma.song.findMany({
          select: {
            id: true,
            title: true,
            slug: true,
            metaTitle: true,
            metaDescription: true,
            seoKeywords: true,
            status: true,
            viewCount: true
          },
          orderBy: { updatedAt: 'desc' },
          take: 100
        })
        break
      case 'artists':
        items = await prisma.artist.findMany({
          select: {
            id: true,
            name: true,
            slug: true,
            metaTitle: true,
            metaDescription: true
          },
          orderBy: { updatedAt: 'desc' },
          take: 100
        })
        break
      case 'genres':
        items = await prisma.genre.findMany({
          select: {
            id: true,
            name: true,
            slug: true,
            metaTitle: true,
            metaDescription: true
          },
          orderBy: { updatedAt: 'desc' },
          take: 100
        })
        break
      case 'albums':
        items = await prisma.album.findMany({
          select: {
            id: true,
            title: true,
            slug: true,
            metaTitle: true,
            metaDescription: true
          },
          orderBy: { updatedAt: 'desc' },
          take: 100
        })
        break
    }

    return NextResponse.json({ items, type })
  } catch (error) {
    console.error('Get SEO error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { id, type, metaTitle, metaDescription, seoKeywords } = data

    let updatedItem
    switch (type) {
      case 'songs':
        updatedItem = await prisma.song.update({
          where: { id: parseInt(id) },
          data: { metaTitle, metaDescription, seoKeywords }
        })
        break
      case 'artists':
        updatedItem = await prisma.artist.update({
          where: { id: parseInt(id) },
          data: { metaTitle, metaDescription }
        })
        break
      case 'genres':
        updatedItem = await prisma.genre.update({
          where: { id: parseInt(id) },
          data: { metaTitle, metaDescription }
        })
        break
      case 'albums':
        updatedItem = await prisma.album.update({
          where: { id: parseInt(id) },
          data: { metaTitle, metaDescription }
        })
        break
    }

    return NextResponse.json({ item: updatedItem })
  } catch (error) {
    console.error('Update SEO error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
