import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: {
      email: 'admin@company.com',
      name: 'System Administrator',
      password: adminPassword,
      role: 'ADMIN',
      department: 'IT',
    },
  })

  // Create technician users
  const techPassword = await bcrypt.hash('tech123', 10)
  const techIT = await prisma.user.upsert({
    where: { email: 'tech.it@company.com' },
    update: {},
    create: {
      email: 'tech.it@company.com',
      name: 'John Smith',
      password: techPassword,
      role: 'TECHNICIAN',
      department: 'IT',
    },
  })

  const techMaintenance = await prisma.user.upsert({
    where: { email: 'tech.maintenance@company.com' },
    update: {},
    create: {
      email: 'tech.maintenance@company.com',
      name: 'Mike Johnson',
      password: techPassword,
      role: 'TECHNICIAN',
      department: 'Maintenance',
    },
  })

  // Create employee users
  const empPassword = await bcrypt.hash('employee123', 10)
  const employee1 = await prisma.user.upsert({
    where: { email: 'jane.doe@company.com' },
    update: {},
    create: {
      email: 'jane.doe@company.com',
      name: 'Jane Doe',
      password: empPassword,
      role: 'EMPLOYEE',
      department: 'Marketing',
    },
  })

  const employee2 = await prisma.user.upsert({
    where: { email: 'bob.wilson@company.com' },
    update: {},
    create: {
      email: 'bob.wilson@company.com',
      name: 'Bob Wilson',
      password: empPassword,
      role: 'EMPLOYEE',
      department: 'Sales',
    },
  })

  // Create sample issues
  const issue1 = await prisma.issue.create({
    data: {
      title: 'Printer not working in Marketing',
      description: 'The main printer on the 2nd floor is showing an error and not printing any documents. Error code: E-502',
      category: 'IT',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      location: 'Building A, Floor 2, Room 205',
      reporterId: employee1.id,
      assigneeId: techIT.id,
    },
  })

  const issue2 = await prisma.issue.create({
    data: {
      title: 'Air conditioning too cold',
      description: 'The AC in the sales office is running too cold even on the lowest setting. Temperature feels like 60°F.',
      category: 'HVAC',
      priority: 'MEDIUM',
      status: 'OPEN',
      location: 'Building B, Floor 1, Sales Office',
      reporterId: employee2.id,
    },
  })

  const issue3 = await prisma.issue.create({
    data: {
      title: 'Broken chair in conference room',
      description: 'One of the office chairs in Conference Room B has a broken wheel and wobbles dangerously.',
      category: 'FURNITURE',
      priority: 'LOW',
      status: 'RESOLVED',
      location: 'Building A, Floor 3, Conference Room B',
      reporterId: employee1.id,
      assigneeId: techMaintenance.id,
      resolvedAt: new Date(),
    },
  })

  const issue4 = await prisma.issue.create({
    data: {
      title: 'Water leak in bathroom',
      description: 'There is a water leak from one of the sinks in the mens bathroom. Water is pooling on the floor.',
      category: 'PLUMBING',
      priority: 'URGENT',
      status: 'IN_PROGRESS',
      location: 'Building A, Floor 1, Mens Bathroom',
      reporterId: employee2.id,
      assigneeId: techMaintenance.id,
    },
  })

  // Add comments
  await prisma.comment.create({
    data: {
      content: 'I have looked at the printer. Need to order a replacement part. Expected to arrive in 2 days.',
      issueId: issue1.id,
      authorId: techIT.id,
    },
  })

  await prisma.comment.create({
    data: {
      content: 'Thank you for the update. Please let me know when its fixed.',
      issueId: issue1.id,
      authorId: employee1.id,
    },
  })

  // Add status history
  await prisma.statusHistory.create({
    data: {
      oldStatus: 'OPEN',
      newStatus: 'IN_PROGRESS',
      issueId: issue1.id,
      changedBy: techIT.id,
      note: 'Started investigating the issue',
    },
  })

  console.log('Database seeded successfully!')
  console.log('---')
  console.log('Test accounts:')
  console.log('Admin: admin@company.com / admin123')
  console.log('Technician: tech.it@company.com / tech123')
  console.log('Employee: jane.doe@company.com / employee123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
