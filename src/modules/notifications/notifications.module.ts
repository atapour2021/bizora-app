import { Controller, Get, Injectable, Module, Param, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification) private readonly repo: Repository<Notification>,
  ) {}

  findAll(): Promise<Notification[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async markAsRead(id: string): Promise<{ success: boolean }> {
    await this.repo.update({ id }, { read: true });
    return { success: true };
  }

  async markAllAsRead(): Promise<{ success: boolean }> {
    await this.repo.update({}, { read: true });
    return { success: true };
  }
}

@ApiTags('Notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get() findAll(): Promise<Notification[]> { return this.service.findAll(); }
  @Patch(':id/read') markAsRead(@Param('id') id: string) { return this.service.markAsRead(id); }
  @Patch('read-all') markAllAsRead() { return this.service.markAllAsRead(); }
}

@Module({
  controllers: [NotificationsController],
  providers: [NotificationsService],
})
export class NotificationsModule {}
