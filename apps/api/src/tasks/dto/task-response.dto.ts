import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';

export class TaskResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Prepare assessment' })
  title!: string;

  @ApiProperty({ example: 'Review API tests' })
  description!: string;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.TO_DO })
  status!: TaskStatus;

  @ApiProperty({ example: '2026-12-03', format: 'date' })
  dueDate!: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  updatedAt!: Date;
}

export class PaginatedTasksResponseDto {
  @ApiProperty({ type: [TaskResponseDto] })
  items!: TaskResponseDto[];

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 0 })
  total!: number;

  @ApiProperty({ example: 0 })
  totalPages!: number;
}

export class TaskStatsResponseDto {
  @ApiProperty({ example: 10 })
  total!: number;

  @ApiProperty({ example: 4 })
  toDo!: number;

  @ApiProperty({ example: 3 })
  inProgress!: number;

  @ApiProperty({ example: 3 })
  completed!: number;

  @ApiProperty({ example: 1 })
  overdue!: number;

  @ApiProperty({ example: 30 })
  completionPercentage!: number;
}
