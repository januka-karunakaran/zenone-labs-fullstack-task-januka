import { PrismaClient, Role, TaskStatus } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

const DEMO_TASKS = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    title: 'Plan weekly sprint priorities',
    description: 'Synthetic demo task for reviewing task list sorting.',
    status: TaskStatus.TO_DO,
    dueDate: new Date('2026-12-04T00:00:00.000Z'),
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    title: 'Draft API documentation examples',
    description: 'Synthetic demo task in progress.',
    status: TaskStatus.IN_PROGRESS,
    dueDate: new Date('2026-12-03T00:00:00.000Z'),
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    title: 'Verify responsive task filters',
    description: 'Synthetic completed demo task.',
    status: TaskStatus.COMPLETED,
    dueDate: new Date('2026-12-01T00:00:00.000Z'),
  },
];

async function main(): Promise<void> {
  if (process.env.ALLOW_DEMO_PROVISIONING !== 'true') {
    throw new Error(
      'Demo provisioning is opt-in. Set ALLOW_DEMO_PROVISIONING=true to execute.',
    );
  }

  const email = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();
  const password = process.env.DEMO_USER_PASSWORD;

  if (!email) {
    throw new Error('DEMO_USER_EMAIL is required');
  }
  if (!password || password.length < 12 || password.length > 128) {
    throw new Error('DEMO_USER_PASSWORD must be 12-128 characters');
  }

  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: 'Demo User',
      passwordHash,
      role: Role.USER,
    },
    create: {
      email,
      name: 'Demo User',
      passwordHash,
      role: Role.USER,
    },
  });

  for (const task of DEMO_TASKS) {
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
    `Opt-in demo provisioning complete for role=USER email=${user.email} tasks=${DEMO_TASKS.length}`,
  );
}

main()
  .catch((error) => {
    console.error(
      'Demo provisioning failed:',
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
