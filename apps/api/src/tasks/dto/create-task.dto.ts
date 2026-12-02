import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';
import { IsCalendarDate } from '../validators/is-calendar-date.validator';

export class CreateTaskDto {
  @ApiProperty({ example: 'Prepare assessment', minLength: 1, maxLength: 150 })
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @Length(1, 150)
  title!: string;

  @ApiProperty({
    example: 'Review API tests',
    required: false,
    default: '',
    maxLength: 2000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string = '';

  @ApiProperty({
    enum: [TaskStatus.TO_DO, TaskStatus.IN_PROGRESS],
    example: TaskStatus.TO_DO,
    description:
      'Initial task status. COMPLETED is not allowed when creating a new task.',
  })
  @IsEnum(TaskStatus)
  @IsIn([TaskStatus.TO_DO, TaskStatus.IN_PROGRESS], {
    message: 'A new task cannot be created with Completed status.',
  })
  status!: TaskStatus;

  @ApiProperty({
    example: '2026-12-03',
    format: 'date',
    description:
      'Due date (YYYY-MM-DD). Must be today or a future date in the application timezone.',
  })
  @IsCalendarDate()
  dueDate!: string;
}
