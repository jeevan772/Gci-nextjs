import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListCoursesQueryDto {
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) limit?: number = 50;
  @IsOptional() @IsString() category?: string;
}

export class CreateCourseDto {
  @IsString() code: string;
  @IsString() title: string;
  @IsString() category: string;
  @IsString() duration: string;
  @Type(() => Number) @IsInt() @Min(0) feeINR: number;
}

export class CreateBatchDto {
  @IsString() name: string;
  @IsString() room: string;
  @IsString() timing: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) capacity?: number = 25;
  @IsOptional() @IsString() staffId?: string;
}
