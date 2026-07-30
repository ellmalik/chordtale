import { NextResponse } from 'next/server'
import prisma from '@/lib/db'

export async function GET() {
  try {
    // Pertama dapatkan semua user untuk melihat daftar
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    })
    
    // Update status semua user dengan role SUPER_ADMIN menjadi ACTIVE
    const updatedUsers = await prisma.user.updateMany({
      where: {
        role: 'SUPER_ADMIN',
      },
      data: {
        status: 'ACTIVE',
      },
    })
    
    const admins = await prisma.user.findMany({
      where: { role: 'SUPER_ADMIN' },
    })
    
    return NextResponse.json({
      success: true,
      allUsers,
      updatedCount: updatedUsers.count,
      admins: admins.map(a => ({ id: a.id, email: a.email, status: a.status })),
    })
  } catch (error) {
    console.error('Error fixing admin status:', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
