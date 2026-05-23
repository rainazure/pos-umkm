import { Controller, Post, Body, UseGuards, Get, Request, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Throttle, SkipThrottle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './auth.guard';
import { Request as ExpressRequest } from 'express';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 percobaan per menit
  @ApiOperation({ summary: 'Login dengan email dan password' })
  async login(@Body() dto: LoginDto, @Req() req: ExpressRequest) {
    const ip = req.ip || req.headers['x-forwarded-for'] as string || '';
    const userAgent = req.headers['user-agent'] || '';

    // Cek brute-force throttle
    const throttleGuard = this.authService.getLoginThrottle();
    const fakeContext = {
      switchToHttp: () => ({ getRequest: () => ({ body: dto }) }),
    };
    throttleGuard.canActivate(fakeContext as never);

    const user = await this.authService.validateUser(dto.email, dto.password, ip, userAgent);

    if (!user) {
      const { HttpException, HttpStatus } = await import('@nestjs/common');
      throw new HttpException(
        {
          success: false,
          message: 'Email atau password salah',
        },
        HttpStatus.UNAUTHORIZED,
      );
    }

    return this.authService.login(user);
  }

  @Post('register')
  @Throttle({ default: { limit: 3, ttl: 600000 } }) // 3 registrasi per 10 menit
  @ApiOperation({ summary: 'Daftar tenant dan akun owner baru' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @SkipThrottle()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ambil profil user saat ini' })
  async profile(@Request() req: { user: { id: string } }) {
    return this.authService.getProfile(req.user.id);
  }
}
