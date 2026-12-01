import { PrismaClient, Role, TaskStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const DEV_TASKS = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: 'Review software requirements specification',
    description: 'Verify FR-01 through FR-16 acceptance criteria.',
    status: TaskStatus.COMPLETED,
    dueDate: new Date('2026-12-01T00:00:00.000Z'),
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: 'Verify authentication and CSRF protection',
    description: 'Check session cookie flags, Origin checks, and Argon2id hashing.',
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-12-02T00:00:00.000Z'),
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: 'Prepare integration test suite',
    description: 'Run owner-isolation IDOR tests against PostgreSQL.',
    status: TaskStatus.TO_DO,
    dueDate: new Date('2026-12-03T00:00:00.000Z'),
  },
];

async function main(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Development seed must not run in production');
  }
  if (
    process.env.NEON_BRANCH === 'production' &&
    process.env.ALLOW_DEV_SEED_ON_PROD !== 'true'
  ) {
    throw new Error(
      'Development seed must not run against the Neon production branch',
    );
  }

  const devEmail = (process.env.DEV_SEED_EMAIL ?? 'dev@taskflow.local')
    .trim()
    .toLowerCase();
  const devPassword =
    process.env.DEV_SEED_PASSWORD ?? 'local-dev-password-1234';

  if (devPassword.length < 12) {
    throw new Error('DEV_SEED_PASSWORD must be at least 12 characters');
  }

  const passwordHash = await argon2.hash(devPassword, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const user = await prisma.user.upsert({
    where: { email: devEmail },
    update: {
      name: 'Local Developer',
      passwordHash,
      role: Role.USER,
    },
    create: {
      email: devEmail,
      name: 'Local Developer',
      passwordHash,
      role: Role.USER,
    },
  });

  for (const task of DEV_TASKS) {
    await prisma.task.upsert({
      where: { id: task.id },
      update: {
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate,
      },
      create: {
        id: task.id,
        userId: user.id,
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate,
      },
    });
  }

  console.log(
    `Deterministic development seed complete for user=${user.email} tasks=${DEV_TASKS.length}`,
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
