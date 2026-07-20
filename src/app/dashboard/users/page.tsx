import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import prisma from '@/lib/db'
import UsersPageClient from './page.client'

export default async function UsersPage() {
  const user = await getCurrentUser()
  
  if (!user || user.role !== 'SUPER_ADMIN') {
    redirect('/dashboard')
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  })

  // Normalisasi status menjadi uppercase untuk konsistensi
  const normalizeStatus = (status: string) => {
    const s = status.toUpperCase();
    if (['ACTIVE', 'PENDING', 'REJECTED'].includes(s)) return s;
    // Jika status tidak dikenal, default ke ACTIVE untuk user lama
    return 'ACTIVE';
  };

  return (
    <UsersPageClient initialUsers={users.map(u => ({
      ...u,
      status: normalizeStatus(u.status),
      createdAt: u.createdAt.toISOString(),
    }))} />
  )
}
