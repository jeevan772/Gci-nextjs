import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListUsersQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 20;
  @IsOptional() @IsString() role?: string;
}

export class UpdateUserStatusDto {
  @IsBoolean() isActive: boolean;
}

export class UpdateUserRoleDto {
  @IsEnum(['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT'])
  role: 'SUPER_ADMIN' | 'INSTITUTE_ADMIN' | 'RECEPTIONIST' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';
}
