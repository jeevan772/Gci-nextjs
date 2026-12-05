import { IsEnum, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListAttendanceQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 50;
  @IsOptional() @IsString() date?: string;
  @IsOptional() @IsString() studentId?: string;
}

export class MarkAttendanceDto {
  @IsString() studentId: string;
  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/) date: string;
  @IsEnum(['PRESENT', 'ABSENT', 'LATE']) status: 'PRESENT' | 'ABSENT' | 'LATE';
}
