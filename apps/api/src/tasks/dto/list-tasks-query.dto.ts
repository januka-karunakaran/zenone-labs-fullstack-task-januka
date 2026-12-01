import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskStatus } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export const ALLOWED_TASK_SORT_FIELDS = [
  'dueDate',
  'createdAt',
  'updatedAt',
  'title',
] as const;
export type TaskSortField = (typeof ALLOWED_TASK_SORT_FIELDS)[number];

export const ALLOWED_SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof ALLOWED_SORT_ORDERS)[number];

export class ListTasksQueryDto {
  @ApiPropertyOptional({
    description: 'Case-insensitive substring search across title and description',
    maxLength: 100,
  })
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @ApiPropertyOptional({
    enum: ALLOWED_TASK_SORT_FIELDS,
    default: 'createdAt',
  })
  @IsOptional()
  @IsIn(ALLOWED_TASK_SORT_FIELDS)
  sort?: TaskSortField = 'createdAt';

  @ApiPropertyOptional({ enum: ALLOWED_SORT_ORDERS, default: 'desc' })
  @IsOptional()
  @IsIn(ALLOWED_SORT_ORDERS)
  order?: SortOrder = 'desc';
}
