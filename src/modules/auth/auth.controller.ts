import { Body, Controller, NotImplementedException, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthResponse, AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';
import { LoginDto, RefreshTokenDto, RegisterDto } from './dto/auth.dto';

@ApiTags('Auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  login(@Body() dto: LoginDto): Promise<AuthResponse> {
    return this.authService.login(dto);
  }

  @Post('register')
  register(@Body() dto: RegisterDto): Promise<AuthResponse> {
    return this.authService.register(dto);
  }

  @Post('refresh')
  refresh(@Body() dto: RefreshTokenDto): Promise<AuthResponse> {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  logout(@Body() dto: RefreshTokenDto): Promise<{ success: boolean }> {
    return this.authService.logout(dto.refreshToken);
  }

  @Post('forgot-password')
  forgotPassword(): never {
    const hasMailer = Boolean(process.env.SMTP_HOST || process.env.RESEND_API_KEY);
    if (!hasMailer) {
      throw new NotImplementedException(
        'سرویس ارسال ایمیل بازیابی رمز عبور در این نسخه پیکربندی نشده است. لطفاً با مدیر سیستم تماس بگیرید.',
      );
    }
    throw new NotImplementedException('ارسال ایمیل بازیابی رمز عبور هنوز فعال نشده است.');
  }
}
