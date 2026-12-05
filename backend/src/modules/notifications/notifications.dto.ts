import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListNotificationsQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) limit?: number = 20;
}

export class CreateNotificationDto {
  @IsString() title: string;
  @IsString() body: string;
  @IsOptional() @IsString() tag?: string = 'Notice';
  @IsOptional() @IsEnum(['SUPER_ADMIN', 'INSTITUTE_ADMIN', 'RECEPTIONIST', 'ACCOUNTANT', 'TEACHER', 'STUDENT'])
  targetRole?: 'SUPER_ADMIN' | 'INSTITUTE_ADMIN' | 'RECEPTIONIST' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';
}
