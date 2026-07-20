const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Listing all users...');
  
  // Lihat semua user
  const allUsers = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });
  
  console.log('\n📋 All users:');
  console.table(allUsers);
  
  // Update semua SUPER_ADMIN menjadi ACTIVE
  console.log('\n🔄 Updating all SUPER_ADMIN to ACTIVE status...');
  const updatedAdmins = await prisma.user.updateMany({
    where: { role: 'SUPER_ADMIN' },
    data: { status: 'ACTIVE' },
  });
  
  console.log(`✅ Updated ${updatedAdmins.count} admin(s)`);
  
  // Lihat semua user lagi
  const allUsersAfter = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true,
    },
  });
  
  console.log('\n📋 Users after update:');
  console.table(allUsersAfter);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
