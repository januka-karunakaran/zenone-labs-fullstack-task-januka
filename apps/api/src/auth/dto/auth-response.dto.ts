import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class SafeUserResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'user@example.com' })
  email!: string;

  @ApiProperty({ example: 'Demo User' })
  name!: string;

  @ApiProperty({ enum: Role, example: Role.USER })
  role!: Role;

  @ApiProperty()
  createdAt!: Date;
}

export class CsrfResponseDto {
  @ApiProperty()
  csrfToken!: string;
}
