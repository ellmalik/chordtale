import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const artistId = searchParams.get('artistId')
    
    let where: any = {}
    
    if (artistId) {
      where.artistId = parseInt(artistId)
    }

    const albums = await prisma.album.findMany({
      where,
      orderBy: { title: 'asc' },
    })

    return NextResponse.json(albums)
  } catch (error) {
    console.error('Get albums error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
