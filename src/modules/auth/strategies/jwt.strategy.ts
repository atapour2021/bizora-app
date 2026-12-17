import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  orgId?: string;
  fullName?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_ACCESS_SECRET', 'bizora-dev-access-secret-2026'),
    });
  }

  validate(payload: JwtPayload) {
    return {
      userId: payload.sub,
      orgId: payload.orgId || payload.sub,
      role: payload.role,
      email: payload.email,
      fullName: payload.fullName || '',
    };
  }
}
