const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean up
  await prisma.task.deleteMany();
  await prisma.projectMember.deleteMany();
  await prisma.project.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // Create users
  const hashedPassword = await bcrypt.hash('Password123', 10);

  const alice = await prisma.user.create({
    data: {
      name: 'Alice Admin',
      email: 'alice@ethara.ai',
      password: hashedPassword,
      role: 'ADMIN',
    },
  });

  const bob = await prisma.user.create({
    data: {
      name: 'Bob Member',
      email: 'bob@ethara.ai',
      password: hashedPassword,
      role: 'MEMBER',
    },
  });

  console.log('✅ Created users:', alice.email, bob.email);

  // Create projects
  const project1 = await prisma.project.create({
    data: {
      name: 'Ethara Platform v2',
      description: 'Building the next version of the Ethara AI platform with enhanced features and performance improvements.',
      ownerId: alice.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Marketing Website Redesign',
      description: 'Redesigning the marketing website to improve conversion rates and user experience.',
      ownerId: alice.id,
    },
  });

  console.log('✅ Created projects:', project1.name, project2.name);

  // Add members to projects
  await prisma.projectMember.createMany({
    data: [
      { projectId: project1.id, userId: alice.id, role: 'ADMIN' },
      { projectId: project1.id, userId: bob.id, role: 'MEMBER' },
      { projectId: project2.id, userId: alice.id, role: 'ADMIN' },
      { projectId: project2.id, userId: bob.id, role: 'MEMBER' },
    ],
  });

  console.log('✅ Added members to projects');

  // Create tasks
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const tasks = await prisma.task.createMany({
    data: [
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure GitHub Actions for automated testing and deployment to Railway.',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: yesterday,
        projectId: project1.id,
        assigneeId: alice.id,
        createdById: alice.id,
      },
      {
        title: 'Implement authentication module',
        description: 'Build JWT-based authentication with refresh token rotation.',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: tomorrow,
        projectId: project1.id,
        assigneeId: bob.id,
        createdById: alice.id,
      },
      {
        title: 'Design database schema',
        description: 'Create the Prisma schema for users, projects, and tasks.',
        status: 'DONE',
        priority: 'HIGH',
        dueDate: yesterday,
        projectId: project1.id,
        assigneeId: alice.id,
        createdById: alice.id,
      },
      {
        title: 'Create landing page wireframes',
        description: 'Design wireframes for the new marketing site landing page.',
        status: 'TODO',
        priority: 'MEDIUM',
        dueDate: nextWeek,
        projectId: project2.id,
        assigneeId: bob.id,
        createdById: alice.id,
      },
      {
        title: 'SEO audit and optimization',
        description: 'Run full SEO audit and implement recommendations.',
        status: 'TODO',
        priority: 'LOW',
        dueDate: nextWeek,
        projectId: project2.id,
        assigneeId: alice.id,
        createdById: alice.id,
      },
    ],
  });

  console.log('✅ Created', tasks.count, 'tasks');
  console.log('');
  console.log('🎉 Seed complete!');
  console.log('');
  console.log('Login credentials:');
  console.log('  Admin: alice@ethara.ai / Password123');
  console.log('  Member: bob@ethara.ai / Password123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
