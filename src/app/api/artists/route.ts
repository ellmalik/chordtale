import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const limit = parseInt(searchParams.get('limit') || '1000')

    let where: any = { status: 'active' }

    if (search) {
      where.name = { contains: search }
    }

    const artists = await prisma.artist.findMany({
      where,
      orderBy: { name: 'asc' },
      take: limit,
    })

    return NextResponse.json({ artists })
  } catch (error) {
    console.error('Get artists error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN', 'EDITOR'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const data = await request.json()
    const { name, slug, country, bio } = data

    if (!name || !slug) {
      return NextResponse.json({ error: 'Nama dan slug diperlukan' }, { status: 400 })
    }

    const artist = await prisma.artist.create({
      data: { name, slug, country, bio }
    })

    return NextResponse.json({ artist })
  } catch (error) {
    console.error('Create artist error:', error)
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
    const { id, name, slug, country, bio } = data

    if (!id) {
      return NextResponse.json({ error: 'ID diperlukan' }, { status: 400 })
    }

    const artist = await prisma.artist.update({
      where: { id: parseInt(id) },
      data: { name, slug, country, bio }
    })

    return NextResponse.json({ artist })
  } catch (error) {
    console.error('Update artist error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user || !['SUPER_ADMIN', 'ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'ID diperlukan' }, { status: 400 })
    }

    await prisma.artist.update({
      where: { id: parseInt(id) },
      data: { status: 'inactive' }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete artist error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}