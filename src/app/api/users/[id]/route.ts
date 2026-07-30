import { NextResponse } from 'next/server'
import prisma from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { Role } from '@prisma/client'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const user = await getCurrentUser()

    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { role, status } = await request.json()

    const userId = parseInt(id, 10)

    if (Number.isNaN(userId)) {
      return NextResponse.json(
        { error: 'Invalid user ID' },
        { status: 400 }
      )
    }

    // Tidak boleh mengubah akun sendiri
    if (userId === user.id) {
      return NextResponse.json(
        { error: 'Cannot change your own account' },
        { status: 400 }
      )
    }

    const updateData: {
      role?: Role
      status?: string
    } = {}

    if (role) {
      updateData.role = role as Role
    }

    if (status) {
      updateData.status = status
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    })

    return NextResponse.json({
      user: updatedUser,
    })
  } catch (error) {
    console.error('Update user error:', error)

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
