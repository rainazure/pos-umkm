import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({ usernameField: 'email', passReqToCallback: true });
  }

  async validate(req: { ip?: string; headers?: Record<string, string> }, email: string, password: string) {
    const ip = req.ip || req.headers?.['x-forwarded-for'] || '';
    const userAgent = req.headers?.['user-agent'] || '';
    const user = await this.authService.validateUser(email, password, ip, userAgent);
    if (!user) {
      throw new UnauthorizedException('Email atau password salah');
    }
    return user;
  }
}
