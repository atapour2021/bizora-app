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
    return this.issueTokens(user.id, user.email, user.fullName, user.businessName, user.role.name);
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
    return this.issueTokens(user.id, user.email, user.fullName, user.businessName, user.role.name);
  }

  async refresh(rawToken: string): Promise<AuthResponse> {
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.refreshRepo.findOne({
      where: { tokenHash, revoked: false },
      relations: { user: { role: true } },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('توکن بازیابی نامعتبر یا منقضی شده است.');
    }
    stored.revoked = true;
    await this.refreshRepo.save(stored);
    const u = stored.user;
    return this.issueTokens(u.id, u.email, u.fullName, u.businessName, u.role.name);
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
  ): Promise<AuthResponse> {
    const accessToken = await this.jwtService.signAsync(
      { sub: userId, email, role },
      {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'bizora-dev-access-secret-2026'),
        expiresIn: '15m',
      },
    );
    const rawRefresh = randomBytes(48).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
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
      user: { id: userId, fullName, email, businessName, role },
    };
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}
