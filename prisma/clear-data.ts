import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Clearing all data...')

  // Delete in order due to foreign key constraints
  await prisma.comment.deleteMany({})
  await prisma.statusHistory.deleteMany({})
  await prisma.issue.deleteMany({})
  await prisma.user.deleteMany({})

  console.log('All data cleared!')

  // Create only admin user for access
  const adminPassword = await bcrypt.hash('admin123', 10)
  await prisma.user.create({
    data: {
      email: 'admin@company.com',
      name: 'Administrator',
      password: adminPassword,
      role: 'ADMIN',
      department: 'IT',
    },
  })

  console.log('---')
  console.log('Database cleared. Admin account created:')
  console.log('Email: admin@company.com')
  console.log('Password: admin123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
