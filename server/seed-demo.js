const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding demo data...');

  // Get users
  const admin = await prisma.user.findUnique({ where: { email: 'admin@test.com' } });
  const member = await prisma.user.findUnique({ where: { email: 'member@test.com' } });

  if (!admin || !member) {
    console.error('Please ensure admin@test.com and member@test.com exist before running this.');
    process.exit(1);
  }

  // Clear existing projects to avoid clutter, or just create new ones
  // We'll just create new ones so the UI looks full.

  // Project 1: Website Redesign (Admin is ADMIN, Member is MEMBER)
  const p1 = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Overhaul the landing page and dashboard UI to be modern and fully responsive.',
      creatorId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: 'ADMIN' },
          { userId: member.id, role: 'MEMBER' }
        ]
      }
    }
  });

  // Project 2: Mobile App Launch (Admin is MEMBER, Member is ADMIN)
  const p2 = await prisma.project.create({
    data: {
      name: 'Mobile App Launch',
      description: 'Prepare the React Native mobile application for the upcoming Q3 release.',
      creatorId: member.id,
      members: {
        create: [
          { userId: member.id, role: 'ADMIN' },
          { userId: admin.id, role: 'MEMBER' }
        ]
      }
    }
  });

  // Project 3: Backend API V2 (Admin is ADMIN, Member not invited)
  const p3 = await prisma.project.create({
    data: {
      name: 'Backend API V2',
      description: 'Migrate the legacy REST endpoints to the new GraphQL architecture.',
      creatorId: admin.id,
      members: {
        create: [
          { userId: admin.id, role: 'ADMIN' }
        ]
      }
    }
  });

  // Add tasks to P1
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.task.createMany({
    data: [
      { title: 'Design Figma Mockups', description: 'Create high fidelity mockups.', status: 'DONE', priority: 'HIGH', projectId: p1.id, assignedTo: admin.id, dueDate: yesterday },
      { title: 'Develop Navbar', description: 'Implement the glassmorphic navbar.', status: 'IN_PROGRESS', priority: 'MEDIUM', projectId: p1.id, assignedTo: member.id, dueDate: nextWeek },
      { title: 'Setup Authentication', description: 'Fix JWT tokens.', status: 'TODO', priority: 'HIGH', projectId: p1.id, assignedTo: admin.id, dueDate: nextWeek },
      { title: 'Overdue Fixes', description: 'Fix the breaking layout.', status: 'TODO', priority: 'HIGH', projectId: p1.id, assignedTo: member.id, dueDate: yesterday },
      { title: 'Write Tests', description: 'Add jest unit tests.', status: 'TODO', priority: 'LOW', projectId: p1.id, assignedTo: null, dueDate: nextWeek }
    ]
  });

  // Add tasks to P2
  await prisma.task.createMany({
    data: [
      { title: 'Publish to App Store', description: 'Submit build to Apple.', status: 'IN_PROGRESS', priority: 'HIGH', projectId: p2.id, assignedTo: member.id, dueDate: nextWeek },
      { title: 'Fix Android Crash', description: 'Resolve the null pointer on startup.', status: 'TODO', priority: 'HIGH', projectId: p2.id, assignedTo: admin.id, dueDate: yesterday }
    ]
  });

  console.log('Demo data seeded successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
