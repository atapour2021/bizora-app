import { Body, Controller, Get, Injectable, Module, Put } from '@nestjs/common';
import { ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { Repository } from 'typeorm';
import { Roles } from '../auth/decorators/roles.decorator';
import { BusinessProfile } from './entities/business-profile.entity';
import { BusinessSetting } from './entities/business-setting.entity';

export class UpdateSettingsDto {
  @ApiPropertyOptional() @IsOptional() @IsString() businessName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() email?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() currency?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() calendar?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() defaultTaxPercent?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() allowNegativeStock?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() aiTone?: string;
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(BusinessProfile) private readonly profileRepo: Repository<BusinessProfile>,
    @InjectRepository(BusinessSetting) private readonly settingsRepo: Repository<BusinessSetting>,
  ) {}

  async getAll() {
    const profile = (await this.profileRepo.findOne({ where: {} })) ?? this.profileRepo.create({});
    const settings = (await this.settingsRepo.findOne({ where: {} })) ?? this.settingsRepo.create({});
    return { profile, settings };
  }

  async update(dto: UpdateSettingsDto) {
    const { profile, settings } = await this.getAll();
    if (dto.businessName !== undefined) profile.businessName = dto.businessName;
    if (dto.phone !== undefined) profile.phone = dto.phone;
    if (dto.email !== undefined) profile.email = dto.email;
    if (dto.currency !== undefined) settings.currency = dto.currency;
    if (dto.calendar !== undefined) settings.calendar = dto.calendar;
    if (dto.defaultTaxPercent !== undefined) settings.defaultTaxPercent = dto.defaultTaxPercent;
    if (dto.allowNegativeStock !== undefined) settings.allowNegativeStock = dto.allowNegativeStock;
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

  @Get() getAll() { return this.service.getAll(); }
  @Roles('admin', 'manager')
  @Put() update(@Body() dto: UpdateSettingsDto) { return this.service.update(dto); }
}

@Module({
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule {}
