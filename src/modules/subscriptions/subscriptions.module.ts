import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Global,
  Injectable,
  Module,
  NotFoundException,
  OnModuleInit,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { DataSource, Repository } from 'typeorm';
import { Roles } from '../auth/decorators/roles.decorator';
import { Notification } from '../notifications/entities/notification.entity';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';
import { AiUsageLog } from './entities/ai-usage-log.entity';
import { Plan } from './entities/plan.entity';
import { UserSubscription } from './entities/user-subscription.entity';
import { WalletTransaction } from './entities/wallet-transaction.entity';
import { Wallet } from './entities/wallet.entity';

export class ChargeWalletDto {
  @ApiProperty() @IsInt() @Min(1000) amountToman!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class AdminAdjustWalletDto {
  @ApiProperty() @IsInt() amountToman!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
}

export class UpgradePlanDto {
  @ApiProperty({ enum: ['starter', 'pro', 'enterprise'] })
  @IsIn(['starter', 'pro', 'enterprise'])
  planCode!: 'starter' | 'pro' | 'enterprise';
}

export class RechargeTokensDto {
  @ApiProperty() @IsInt() @Min(1000) tokens!: number;
}

export class UpdatePlanDto {
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) priceToman?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1000) monthlyTokenLimit?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) monthlyImageLimit?: number;
}

@Injectable()
export class SubscriptionsService implements OnModuleInit {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Plan) private readonly plansRepo: Repository<Plan>,
    @InjectRepository(UserSubscription) private readonly subsRepo: Repository<UserSubscription>,
    @InjectRepository(AiUsageLog) private readonly logsRepo: Repository<AiUsageLog>,
    @InjectRepository(Notification) private readonly notifRepo: Repository<Notification>,
    @InjectRepository(Wallet) private readonly walletsRepo: Repository<Wallet>,
    @InjectRepository(WalletTransaction) private readonly walletTxRepo: Repository<WalletTransaction>,
    private readonly usersService: UsersService,
  ) {}

  async onModuleInit(): Promise<void> {
    if ((await this.plansRepo.count()) === 0) {
      await this.plansRepo.save([
        this.plansRepo.create({
          code: 'starter',
          name: 'پایه (رایگان)',
          priceToman: 0,
          monthlyTokenLimit: 10000,
          monthlyImageLimit: 5,
          maxProducts: 50,
          maxWarehouses: 1,
          features: { ocr: false, contentStudio: true, analytics: true, accounting: false },
        }),
        this.plansRepo.create({
          code: 'pro',
          name: 'حرفه‌ای',
          priceToman: 490000,
          monthlyTokenLimit: 150000,
          monthlyImageLimit: 50,
          maxProducts: 10000,
          maxWarehouses: 3,
          features: { ocr: true, contentStudio: true, analytics: true, accounting: true },
        }),
        this.plansRepo.create({
          code: 'enterprise',
          name: 'سازمانی',
          priceToman: 1490000,
          monthlyTokenLimit: 1000000,
          monthlyImageLimit: 9999,
          maxProducts: 100000,
          maxWarehouses: 100,
          features: { ocr: true, contentStudio: true, analytics: true, accounting: true },
        }),
      ]);
    }
  }

  getPlans(): Promise<Plan[]> {
    return this.plansRepo.find({ order: { priceToman: 'ASC' } });
  }

  private async resetUsageIfNewMonth(sub: UserSubscription): Promise<UserSubscription> {
    const now = new Date();
    const ps = sub.periodStart ? new Date(sub.periodStart) : null;
    if (!ps || ps.getUTCFullYear() !== now.getUTCFullYear() || ps.getUTCMonth() !== now.getUTCMonth()) {
      sub.tokensUsed = 0;
      sub.imagesUsed = 0;
      sub.periodStart = now;
      return this.subsRepo.save(sub);
    }
    return sub;
  }

  async getOrCreateSubscription(userId: string, role = 'customer'): Promise<UserSubscription> {
    const existing = await this.subsRepo.findOne({ where: { userId } });
    if (existing) return this.resetUsageIfNewMonth(existing);

    const targetCode = role === 'admin' ? 'enterprise' : 'starter';
    const plan =
      (await this.plansRepo.findOne({ where: { code: targetCode } })) ??
      (await this.plansRepo.findOne({ where: {} }));

    if (!plan) throw new NotFoundException('پلن پیش‌فرض یافت نشد.');

    return this.subsRepo.save(
      this.subsRepo.create({
        userId,
        plan,
        status: 'active',
        tokensUsed: 0,
        imagesUsed: 0,
        bonusTokens: 0,
        periodStart: new Date(),
      }),
    );
  }

  async assertCanCreateProduct(userId: string, role: string, currentCount: number): Promise<void> {
    if (role === 'admin') return;
    const sub = await this.getOrCreateSubscription(userId, role);
    if (sub.plan.maxProducts > 0 && currentCount >= sub.plan.maxProducts) {
      throw new ForbiddenException(
        `سقف مجاز محصولات پلن فعلی (${sub.plan.maxProducts} محصول) تکمیل شده است. لطفاً پلن خود را ارتقا دهید.`,
      );
    }
  }

  async assertCanCreateWarehouse(userId: string, role: string, currentCount: number): Promise<void> {
    if (role === 'admin') return;
    const sub = await this.getOrCreateSubscription(userId, role);
    if (sub.plan.maxWarehouses > 0 && currentCount >= sub.plan.maxWarehouses) {
      throw new ForbiddenException(
        `سقف مجاز انبارهای پلن فعلی (${sub.plan.maxWarehouses} انبار) تکمیل شده است. لطفاً پلن خود را ارتقا دهید.`,
      );
    }
  }

  async assertCanUseFeature(
    userId: string,
    role: string,
    feature: 'ocr' | 'contentStudio' | 'analytics' | 'accounting',
  ): Promise<void> {
    if (role === 'admin') return;
    const sub = await this.getOrCreateSubscription(userId, role);
    if (!sub.plan.features?.[feature]) {
      throw new ForbiddenException('این قابلیت در پلن فعلی شما فعال نیست. لطفاً پلن خود را ارتقا دهید.');
    }
  }

  async getMySubscriptionSummary(userId: string, role: string) {
    const sub = await this.getOrCreateSubscription(userId, role);
    const totalLimit = sub.plan.monthlyTokenLimit + sub.bonusTokens;
    const remainingTokens = Math.max(0, totalLimit - sub.tokensUsed);
    const usagePercent = totalLimit > 0 ? Math.min(100, Math.round((sub.tokensUsed / totalLimit) * 100)) : 0;

    return {
      ...sub,
      totalLimit,
      remainingTokens,
      usagePercent,
      needsRecharge: role !== 'admin' && usagePercent >= 80,
    };
  }

  async assertCanUseAi(userId: string, role: string, isImage = false): Promise<void> {
    if (role === 'admin') return;
    const sub = await this.getOrCreateSubscription(userId, role);
    const totalLimit = sub.plan.monthlyTokenLimit + sub.bonusTokens;

    if (isImage && sub.imagesUsed >= sub.plan.monthlyImageLimit) {
      throw new ForbiddenException(
        'سهمیه تولید تصویر ماهانه شما به پایان رسیده است. لطفاً پلن خود را ارتقا دهید.',
      );
    }
    if (sub.tokensUsed >= totalLimit) {
      await this.sendRechargeNotificationIfNeeded(100);
      throw new ForbiddenException(
        'سهمیه توکن هوش مصنوعی شما به پایان رسیده است. لطفاً پلن خود را ارتقا دهید یا توکن شارژ کنید.',
      );
    }
  }

  async recordUsage(
    userId: string,
    role: string,
    module: 'assistant' | 'content_studio' | 'ocr' | 'analytics',
    provider: 'ai' | 'rule-based' | 'fallback',
    estimatedTokens: number,
    isImage = false,
  ): Promise<void> {
    const sub = await this.getOrCreateSubscription(userId, role);
    const tokens = provider === 'ai' ? Math.max(150, estimatedTokens) : 50;

    await this.logsRepo.save(
      this.logsRepo.create({ userId, module, provider, totalTokens: tokens, isImage }),
    );

    sub.tokensUsed += tokens;
    if (isImage) sub.imagesUsed += 1;
    await this.subsRepo.save(sub);

    const totalLimit = sub.plan.monthlyTokenLimit + sub.bonusTokens;
    const percent = totalLimit > 0 ? Math.round((sub.tokensUsed / totalLimit) * 100) : 0;
    if (role !== 'admin' && percent >= 80) {
      await this.sendRechargeNotificationIfNeeded(percent);
    }
  }

  private async sendRechargeNotificationIfNeeded(percent: number): Promise<void> {
    const title =
      percent >= 100
        ? 'اتمام سهمیه توکن هوش مصنوعی'
        : 'هشدار شارژ مجدد توکن هوش مصنوعی';
    const existing = await this.notifRepo.findOne({ where: { title, read: false } });
    if (existing) return;

    await this.notifRepo.save(
      this.notifRepo.create({
        title,
        description:
          percent >= 100
            ? 'سهمیه توکن شما به پایان رسید؛ برای ادامه از بخش پلن‌ها شارژ کنید.'
            : `${percent}٪ از سهمیه توکن هوش مصنوعی شما مصرف شده است.`,
        time: 'هم‌اکنون',
        read: false,
        icon: 'bolt',
      }),
    );
  }

  async getOrCreateWallet(userId: string): Promise<Wallet> {
    const existing = await this.walletsRepo.findOne({ where: { userId } });
    if (existing) return existing;
    return this.walletsRepo.save(this.walletsRepo.create({ userId, balanceToman: 0 }));
  }

  async getMyWallet(userId: string) {
    const wallet = await this.getOrCreateWallet(userId);
    const transactions = await this.walletTxRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 20,
    });
    return { wallet, transactions };
  }

  async chargeMyWallet(userId: string, amountToman: number, description = 'شارژ کیف پول') {
    await this.dataSource.transaction(async (manager) => {
      let wallet = await manager.findOne(Wallet, { where: { userId } });
      if (!wallet) {
        wallet = manager.create(Wallet, { userId, balanceToman: 0 });
      }
      wallet.balanceToman += amountToman;
      await manager.save(Wallet, wallet);
      await manager.save(
        WalletTransaction,
        manager.create(WalletTransaction, {
          userId,
          type: 'charge',
          amountToman,
          description,
        }),
      );
    });
    return this.getMyWallet(userId);
  }

  async adminAdjustWallet(userId: string, amountToman: number, description = 'تعدیل کیف پول توسط ادمین') {
    await this.dataSource.transaction(async (manager) => {
      let wallet = await manager.findOne(Wallet, { where: { userId } });
      if (!wallet) {
        wallet = manager.create(Wallet, { userId, balanceToman: 0 });
      }
      const next = wallet.balanceToman + amountToman;
      if (next < 0) {
        throw new BadRequestException('موجودی کیف پول نمی‌تواند منفی شود.');
      }
      wallet.balanceToman = next;
      await manager.save(Wallet, wallet);
      await manager.save(
        WalletTransaction,
        manager.create(WalletTransaction, {
          userId,
          type: 'admin_adjust',
          amountToman,
          description,
        }),
      );
    });
    return this.getMyWallet(userId);
  }

  async getAdminWallets() {
    const [users, wallets] = await Promise.all([
      this.usersService.findAll(),
      this.walletsRepo.find(),
    ]);
    const walletMap = new Map(wallets.map((w) => [w.userId, w.balanceToman]));
    return users.map((u) => ({
      userId: u.id,
      fullName: u.fullName,
      email: u.email,
      role: u.role?.name ?? 'customer',
      balanceToman: walletMap.get(u.id) ?? 0,
    }));
  }

  async upgradePlan(userId: string, role: string, planCode: 'starter' | 'pro' | 'enterprise') {
    const plan = await this.plansRepo.findOne({ where: { code: planCode } });
    if (!plan) throw new NotFoundException('پلن مورد نظر یافت نشد.');

    if (role !== 'admin' && plan.priceToman > 0) {
      await this.dataSource.transaction(async (manager) => {
        const wallet = await manager.findOne(Wallet, { where: { userId } });
        if (!wallet || wallet.balanceToman < plan.priceToman) {
          throw new BadRequestException('موجودی کیف پول کافی نیست. لطفاً ابتدا کیف پول خود را شارژ کنید.');
        }
        wallet.balanceToman -= plan.priceToman;
        await manager.save(Wallet, wallet);
        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            userId,
            type: 'plan_purchase',
            amountToman: -plan.priceToman,
            description: `خرید پلن ${plan.name}`,
          }),
        );
      });
    }

    const sub = await this.getOrCreateSubscription(userId, role);
    sub.plan = plan;
    sub.status = 'active';
    await this.subsRepo.save(sub);
    return this.getMySubscriptionSummary(userId, role);
  }

  async rechargeTokens(userId: string, role: string, tokens: number) {
    if (role !== 'admin') {
      const costToman = tokens;
      await this.dataSource.transaction(async (manager) => {
        const wallet = await manager.findOne(Wallet, { where: { userId } });
        if (!wallet || wallet.balanceToman < costToman) {
          throw new BadRequestException('موجودی کیف پول برای خرید بسته توکن کافی نیست.');
        }
        wallet.balanceToman -= costToman;
        await manager.save(Wallet, wallet);
        await manager.save(
          WalletTransaction,
          manager.create(WalletTransaction, {
            userId,
            type: 'token_recharge',
            amountToman: -costToman,
            description: `خرید ${new Intl.NumberFormat('fa-IR').format(tokens)} توکن AI`,
          }),
        );
      });
    }

    const sub = await this.getOrCreateSubscription(userId, role);
    sub.bonusTokens += tokens;
    await this.subsRepo.save(sub);
    return this.getMySubscriptionSummary(userId, role);
  }

  async updatePlan(id: string, dto: UpdatePlanDto): Promise<Plan> {
    const plan = await this.plansRepo.findOne({ where: { id } });
    if (!plan) throw new NotFoundException('پلن یافت نشد.');
    Object.assign(plan, dto);
    return this.plansRepo.save(plan);
  }

  async getAdminUsageReport() {
    const [users, subs] = await Promise.all([
      this.usersService.findAll(),
      this.subsRepo.find(),
    ]);
    const subMap = new Map(subs.map((s) => [s.userId, s]));
    return users.map((u) => {
      const s = subMap.get(u.id);
      const limit = (s?.plan.monthlyTokenLimit ?? 10000) + (s?.bonusTokens ?? 0);
      return {
        userId: u.id,
        fullName: u.fullName,
        email: u.email,
        role: u.role?.name ?? 'customer',
        planName: s?.plan.name ?? 'پایه (رایگان)',
        tokensUsed: s?.tokensUsed ?? 0,
        tokenLimit: limit,
        imagesUsed: s?.imagesUsed ?? 0,
      };
    });
  }
}

interface AuthRequest {
  user: { userId?: string; sub: string; role: string };
}

@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
  constructor(private readonly service: SubscriptionsService) {}

  @Get('plans')
  getPlans() {
    return this.service.getPlans();
  }

  @Get('me')
  getMe(@Req() req: AuthRequest) {
    return this.service.getMySubscriptionSummary(req.user.userId ?? req.user.sub, req.user.role);
  }

  @Post('upgrade')
  upgrade(@Req() req: AuthRequest, @Body() dto: UpgradePlanDto) {
    return this.service.upgradePlan(req.user.userId ?? req.user.sub, req.user.role, dto.planCode);
  }

  @Post('recharge')
  recharge(@Req() req: AuthRequest, @Body() dto: RechargeTokensDto) {
    return this.service.rechargeTokens(req.user.userId ?? req.user.sub, req.user.role, dto.tokens);
  }

  @Roles('admin')
  @Get('admin/usage')
  adminUsage() {
    return this.service.getAdminUsageReport();
  }

  @Roles('admin')
  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.service.updatePlan(id, dto);
  }

  @Roles('admin')
  @Post('admin/recharge/:userId')
  adminRecharge(@Param('userId') userId: string, @Body() dto: RechargeTokensDto) {
    return this.service.rechargeTokens(userId, 'admin', dto.tokens);
  }

  @Get('wallet/me')
  getMyWallet(@Req() req: AuthRequest) {
    return this.service.getMyWallet(req.user.userId ?? req.user.sub);
  }

  @Post('wallet/charge')
  chargeMyWallet(@Req() req: AuthRequest, @Body() dto: ChargeWalletDto) {
    const isProd = process.env.NODE_ENV === 'production';
    const allowManual = process.env.ALLOW_MANUAL_WALLET_CHARGE === 'true';
    if (isProd || !allowManual) {
      throw new ForbiddenException('شارژ مستقیم کیف پول غیرفعال است. لطفاً با مدیر سیستم تماس بگیرید.');
    }
    return this.service.chargeMyWallet(req.user.userId ?? req.user.sub, dto.amountToman, dto.description);
  }

  @Roles('admin')
  @Get('admin/wallets')
  adminWallets() {
    return this.service.getAdminWallets();
  }

  @Roles('admin')
  @Post('admin/wallets/:userId/adjust')
  adminAdjustWallet(@Param('userId') userId: string, @Body() dto: AdminAdjustWalletDto) {
    return this.service.adminAdjustWallet(userId, dto.amountToman, dto.description);
  }
}

@Global()
@Module({
  imports: [UsersModule],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}
