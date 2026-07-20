import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🔄 Updating super admin status...')
  
  // Update status semua user dengan role SUPER_ADMIN menjadi ACTIVE
  const updatedUsers = await prisma.user.updateMany({
    where: {
      role: 'SUPER_ADMIN',
    },
    data: {
      status: 'ACTIVE',
    },
  })
  
  console.log(`✅ Updated ${updatedUsers.count} super admin(s) to ACTIVE status`)
  const admins = await prisma.user.findMany({
    where: { role: 'SUPER_ADMIN' },
  })
  console.log('📧 Super admin(s):', admins.map(a => ({ email: a.email, status: a.status })))
}

main()
  .catch((e) => {
    console.error('❌ Error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
