import { IsOptional, IsString } from 'class-validator';

export class IssueCertificateDto {
  @IsString()
  studentId: string;

  @IsString()
  courseId: string;

  @IsString()
  grade: string;

  @IsOptional()
  @IsString()
  originalName?: string;
}
