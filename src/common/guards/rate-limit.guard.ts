import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';

interface Bucket {
  count: number;
  resetAt: number;
}

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly buckets = new Map<string, Bucket>();
  private readonly windowMs = 60_000;
  private readonly maxRequests = 120;

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = req.ip || 'unknown';
    const key = `${ip}:${req.path}`;
    const now = Date.now();
    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt < now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    existing.count += 1;
    if (existing.count > this.maxRequests) {
      throw new HttpException(
        'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی صبر کنید.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
