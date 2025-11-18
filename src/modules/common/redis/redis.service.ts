import { Injectable } from '@nestjs/common';
import { Service } from '@modules/services/entities/service.entity';
import { ConfigService } from '@nestjs/config';
import { RedisConfig } from '@modules/common/redis/redis.config';

@Injectable()
export class RedisService {
  
  constructor(
    private readonly redisConfig: RedisConfig, 
    private readonly configService: ConfigService,
  ) {}

  async getService(serviceId: string): Promise<Service | null> {
    await this.redisConfig.ensureConnected();
    const client = this.redisConfig.getClient();
    const cacheKey = this.getServiceKey(serviceId);
    const cached = await client.get(cacheKey);
    return cached ? (JSON.parse(cached) as Service) : null;
  }

  async setService(service: Service): Promise<void> {
    await this.redisConfig.ensureConnected();
    const client = this.redisConfig.getClient();
    const cacheKey = this.getServiceKey(service.id);
    await client.set(
      cacheKey,
      JSON.stringify(service),
      'EX',
      this.configService.get<number>('redis.ttl') as number,
    );
  }

  private getServiceKey(serviceId: string): string {
    return `service:${serviceId}`;
  }
}

