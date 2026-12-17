import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { RefreshToken } from './entities/refresh-token.entity';

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    businessName?: string;
    role: string;
    organizationId?: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    @InjectRepository(RefreshToken) private readonly refreshRepo: Repository<RefreshToken>,
  ) {}

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmailWithPassword(dto.identifier);
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('نام کاربری یا رمز عبور اشتباه است.');
    }
    return this.issueTokens(
      user.id,
      user.email,
      user.fullName,
      user.businessName,
      user.role.name,
      user.organizationId || user.id,
    );
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersService.findByEmailWithPassword(dto.email);
    if (existing) {
      throw new ConflictException('این ایمیل قبلاً ثبت شده است.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.createUser({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash,
      businessName: dto.businessName,
    });
    return this.issueTokens(
      user.id,
      user.email,
      user.fullName,
      user.businessName,
      user.role.name,
      user.organizationId || user.id,
    );
  }

  async refresh(rawToken: string): Promise<AuthResponse> {
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.refreshRepo.findOne({
      where: { tokenHash },
      relations: { user: { role: true } },
    });
    if (!stored) {
      throw new UnauthorizedException('توکن بازیابی نامعتبر یا منقضی شده است.');
    }
    if (stored.revoked) {
      // Refresh token reuse detected: revoke all active tokens for this user
      await this.refreshRepo.update(
        { user: { id: stored.user.id }, revoked: false },
        { revoked: true },
      );
      throw new UnauthorizedException('توکن بازیابی نامعتبر یا منقضی شده است.');
    }
    if (stored.expiresAt < new Date()) {
      throw new UnauthorizedException('توکن بازیابی نامعتبر یا منقضی شده است.');
    }
    stored.revoked = true;
    await this.refreshRepo.save(stored);
    // Clean up expired tokens for this user
    await this.refreshRepo
      .createQueryBuilder()
      .delete()
      .where('userId = :userId AND expiresAt < :now', {
        userId: stored.user.id,
        now: new Date(Date.now() - 24 * 60 * 60 * 1000),
      })
      .execute();
    const u = stored.user;
    return this.issueTokens(
      u.id,
      u.email,
      u.fullName,
      u.businessName,
      u.role.name,
      u.organizationId || u.id,
    );
  }

  async logout(rawToken: string): Promise<{ success: boolean }> {
    const tokenHash = this.hashToken(rawToken);
    await this.refreshRepo.update({ tokenHash }, { revoked: true });
    return { success: true };
  }

  private async issueTokens(
    userId: string,
    email: string,
    fullName: string,
    businessName: string | undefined,
    role: string,
    organizationId: string,
  ): Promise<AuthResponse> {
    const accessExpiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRES_IN', '15m');
    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role, orgId: organizationId, fullName },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'bizora-dev-access-secret-2026'),
        expiresIn: accessExpiresIn as never,
      },
    );
    const rawRefresh = randomBytes(48).toString('hex');
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d');
    const refreshMs = this.parseDurationMs(refreshExpiresIn, 7 * 24 * 60 * 60 * 1000);
    const expiresAt = new Date(Date.now() + refreshMs);
    await this.refreshRepo.save(
      this.refreshRepo.create({
        tokenHash: this.hashToken(rawRefresh),
        expiresAt,
        user: { id: userId } as RefreshToken['user'],
      }),
    );

    return {
      accessToken,
      refreshToken: rawRefresh,
      user: { id: userId, fullName, email, businessName, role, organizationId },
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private parseDurationMs(value: string, fallbackMs: number): number {
    const match = /^(\d+)([smhd])$/i.exec(value.trim());
    if (!match) return fallbackMs;
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    const mult = unit === 's' ? 1000 : unit === 'm' ? 60_000 : unit === 'h' ? 3_600_000 : 86_400_000;
    return amount * mult;
  }
}
