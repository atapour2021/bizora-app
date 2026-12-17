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
  private readonly maxAuthRequests = 20;
  private readonly maxRequests = 120;
  private lastCleanup = Date.now();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const ip = req.ip || 'unknown';
    const path = req.path || '';
    const key = `${ip}:${path}`;
    const now = Date.now();

    if (now - this.lastCleanup > this.windowMs) {
      for (const [k, b] of this.buckets.entries()) {
        if (b.resetAt < now) {
          this.buckets.delete(k);
        }
      }
      this.lastCleanup = now;
    }

    const limit = path.startsWith('/api/v1/auth') || path.startsWith('/auth')
      ? this.maxAuthRequests
      : this.maxRequests;

    const existing = this.buckets.get(key);

    if (!existing || existing.resetAt < now) {
      this.buckets.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    existing.count += 1;
    if (existing.count > limit) {
      throw new HttpException(
        'تعداد درخواست‌ها بیش از حد مجاز است. لطفاً کمی صبر کنید.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    return true;
  }
}
