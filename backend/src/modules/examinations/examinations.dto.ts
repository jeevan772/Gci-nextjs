import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListExaminationsQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 20;
  @IsOptional() @IsString() studentId?: string;
}

export class RecordExamResultDto {
  @IsString() studentId: string;
  @IsString() examName: string;
  @Type(() => Number) @IsInt() @Min(0) @Max(100) scorePct: number;
  @IsString() grade: string;
}
