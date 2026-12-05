import { IsEmail, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { Type } from 'class-transformer';

export class ListStaffQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 20;
}

export class CreateStaffDto {
  @IsString() @MinLength(2) fullName: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) password: string;
  @IsEnum(['INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER'])
  role: 'INSTITUTE_ADMIN' | 'RECEPTIONIST' | 'ACCOUNTANT' | 'TEACHER';
  @IsString() title: string;
  @IsString() department: string;
  @IsString() phone: string;
}
