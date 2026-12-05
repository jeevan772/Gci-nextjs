import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { Request } from 'express';
import { Public } from '../../common/public.decorator';
import { AuthService } from './auth.service';
import { LoginDto, RefreshTokenDto } from './auth.dto';

@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  login(@Body() dto: LoginDto, @Req() req: Request) {
    const ip = (req.ip || req.socket.remoteAddress || '0.0.0.0').replace('::ffff:', '');
    return this.authService.login(dto, ip);
  }

  @Public()
  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto) {
    return this.authService.refresh(dto);
  }

  @Post('logout')
  logout(@Req() req: Request & { user?: { sub: string; jti?: string } }) {
    return this.authService.logout(req.user!.sub, req.user?.jti);
  }

  @Get('me')
  me(@Req() req: Request & { user?: Record<string, unknown> }) {
    return req.user;
  }
}
