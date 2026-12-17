import { Body, Controller, Get, Injectable, Module, Put } from '@nestjs/common';
import { ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser, type CurrentUserData } from '../../common/decorators/current-user.decorator';
import { BusinessProfile } from './entities/business-profile.entity';
import { BusinessSetting } from './entities/business-setting.entity';

export class UpdateSettingsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() businessName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() currency?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() calendar?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() defaultTaxPercent?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() defaultDiscountPercent?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() allowNegativeStock?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() invoicePrefix?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() aiTone?: string;
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(BusinessProfile) private readonly profileRepo: Repository<BusinessProfile>,
    @InjectRepository(BusinessSetting) private readonly settingsRepo: Repository<BusinessSetting>,
  ) {}

  async getAll(orgId: string) {
    const profile =
      (await this.profileRepo.findOne({ where: { orgId } })) ??
      this.profileRepo.create({ orgId });
    const settings =
      (await this.settingsRepo.findOne({ where: { orgId } })) ??
      this.settingsRepo.create({ orgId });
    return { profile, settings };
  }

  async update(dto: UpdateSettingsDto, orgId: string) {
    const { profile, settings } = await this.getAll(orgId);
    if (dto.businessName !== undefined) profile.businessName = dto.businessName;
    if (dto.phone !== undefined) profile.phone = dto.phone;
    if (dto.email !== undefined) profile.email = dto.email;
    if (dto.address !== undefined) profile.address = dto.address;
    if (dto.currency !== undefined) settings.currency = dto.currency;
    if (dto.calendar !== undefined) settings.calendar = dto.calendar;
    if (dto.defaultTaxPercent !== undefined) settings.defaultTaxPercent = dto.defaultTaxPercent;
    if (dto.defaultDiscountPercent !== undefined) settings.defaultDiscountPercent = dto.defaultDiscountPercent;
    if (dto.allowNegativeStock !== undefined) settings.allowNegativeStock = dto.allowNegativeStock;
    if (dto.invoicePrefix !== undefined) settings.invoicePrefix = dto.invoicePrefix;
    if (dto.aiTone !== undefined) settings.aiTone = dto.aiTone;

    return {
      profile: await this.profileRepo.save(profile),
      settings: await this.settingsRepo.save(settings),
    };
  }
}

@ApiTags('Settings')
@Controller('settings')
export class SettingsController {
  constructor(private readonly service: SettingsService) {}

  @Get() getAll(@CurrentUser() user: CurrentUserData) { return this.service.getAll(user.orgId); }
  @Roles('admin', 'manager')
  @Put() update(@CurrentUser() user: CurrentUserData, @Body() dto: UpdateSettingsDto) {
    return this.service.update(dto, user.orgId);
  }
}

@Module({
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
