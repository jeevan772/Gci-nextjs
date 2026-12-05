import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SecurityShieldService } from '../../auth/security-shield.service';

@Module({
  imports: [JwtModule.register({ global: true })],
  controllers: [AuthController],
  providers: [AuthService, SecurityShieldService],
  exports: [AuthService, SecurityShieldService],
})
export class AuthModule {}
