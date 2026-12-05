import { IsOptional, IsString } from 'class-validator';

export class ReportsQueryDto {
  @IsOptional() @IsString() period?: string;
}
