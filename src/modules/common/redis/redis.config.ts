import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisConnectionOption } from './redis.connection';

@Injectable()
export class RedisConfig implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisConfig.name);
  private readonly client: Redis;

  constructor() {
    this.client = new Redis(RedisConnectionOption);

    this.client.on('error', (error) => this.logger.error('Redis error', error.stack) );
    this.client.on('connect', () => this.logger.log('Redis connected') );
    this.client.on('close', () => this.logger.log('Redis closed') );
    this.client.on('reconnecting', () => this.logger.log('Redis reconnecting') );
    this.client.on('end', () => this.logger.log('Redis ended') );
    this.client.on('ready', () => this.logger.log('Redis ready') );
  };

  async onModuleInit(): Promise<void> {
    await this.ensureConnected();
  };

  async onModuleDestroy(): Promise<void> {
    if (this.client.status !== 'end') await this.client.quit();
  };

  getClient(): Redis {
    return this.client;
  };

  async ensureConnected(): Promise<void> {
    try {
      const needsConnect = ['wait', 'close', 'end'].includes(this.client.status);
      if (!needsConnect) return;

      await this.client.connect();
    } catch (error) {
      this.logger.error('Redis connection failed', error.stack);
      throw error;
    }
  };
};

