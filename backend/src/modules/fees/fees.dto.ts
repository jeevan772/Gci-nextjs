import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export enum PaymentChannelDto {
  ONLINE = 'ONLINE',
  OFFLINE_CASH = 'OFFLINE_CASH',
}

export class RecordFeePaymentDto {
  @IsString()
  studentId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  amountINR: number;

  @IsEnum(PaymentChannelDto)
  channel: PaymentChannelDto;

  @IsString()
  method: string;

  @IsOptional()
  @IsString()
  referenceNo?: string;

  @IsOptional()
  @IsString()
  idempotencyKey?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  installmentNo?: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class VerifyGatewayPaymentDto {
  @IsString()
  studentId: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  amountINR: number;

  @IsString()
  gatewayOrderId: string;

  @IsString()
  gatewayPaymentId: string;

  @IsString()
  gatewaySignature: string;

  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}
