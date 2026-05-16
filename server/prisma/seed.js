const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('password123', salt);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@test.com' },
    update: {},
    create: {
      name: 'Admin User',
      email: 'admin@test.com',
      password: hashedPassword,
    },
  });

  const memberUser = await prisma.user.upsert({
    where: { email: 'member@test.com' },
    update: {},
    create: {
      name: 'Member User',
      email: 'member@test.com',
      password: hashedPassword,
    },
  });

  const project = await prisma.project.create({
    data: {
      name: 'Alpha Project',
      description: 'First test project',
      creatorId: adminUser.id,
      members: {
        create: [
          { userId: adminUser.id, role: 'ADMIN' },
          { userId: memberUser.id, role: 'MEMBER' }
        ]
      },
      tasks: {
        create: [
          {
            title: 'Setup Database',
            description: 'Initialize Prisma and seed',
            priority: 'HIGH',
            status: 'DONE',
            assignedTo: adminUser.id
          },
          {
            title: 'Build UI',
            description: 'Create dashboard components',
            priority: 'MEDIUM',
            status: 'IN_PROGRESS',
            assignedTo: memberUser.id,
            dueDate: new Date(Date.now() + 86400000) // Tomorrow
          }
        ]
      }
    }
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
