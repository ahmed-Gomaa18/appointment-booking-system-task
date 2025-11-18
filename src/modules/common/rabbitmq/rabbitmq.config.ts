import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Channel, ConfirmChannel, connect, ChannelModel } from 'amqplib';

@Injectable()
export class RabbitMQConfig implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RabbitMQConfig.name);
  private connection: ChannelModel;
  private publisherChannel: ConfirmChannel;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    await this.ensureConnection();
  }

  async onModuleDestroy(): Promise<void> {
    if (this.publisherChannel) {
      await this.publisherChannel.close().catch(() => undefined);
    }
    if (this.connection) {
      await this.connection.close().catch(() => undefined);
    }
  }

  async getPublisherChannel(): Promise<ConfirmChannel> {
    if (!this.publisherChannel) await this.ensureConnection();
    return this.publisherChannel;
  }

  async createConsumerChannel(): Promise<Channel> {

    if (!this.connection) await this.ensureConnection();
    
    const channel = await this.connection.createChannel();
    await this.setupInfrastructure(channel);
    return channel;

  };

  private async ensureConnection(): Promise<void> {
    if (this.connection) {
      return;
    };

    const url = this.configService.get<string>('rabbitmq.url') as string;
    this.connection = await connect(url);

    this.connection.on('error', (error) =>
      this.logger.error('RabbitMQ connection error', error.stack),
    );

    this.publisherChannel = await this.connection.createConfirmChannel();
    await this.setupInfrastructure(this.publisherChannel);

  };

  private async setupInfrastructure(channel: Channel): Promise<void> {
    const exchange = this.configService.get<string>('rabbitmq.exchange') as string;
    const delayQueue = this.configService.get<string>('rabbitmq.delayQueue') as string;
    const readyQueue = this.configService.get<string>('rabbitmq.readyQueue') as string;
    const delayRoutingKey = this.configService.get<string>('rabbitmq.delayRoutingKey') as string;
    const readyRoutingKey = this.configService.get<string>('rabbitmq.readyRoutingKey') as string;
    const expirationMs = this.configService.get<number>('rabbitmq.expirationMs');

    await channel.assertExchange(exchange, 'direct', { durable: true });

    await channel.assertQueue(delayQueue, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': exchange,
        'x-dead-letter-routing-key': readyRoutingKey,
        'x-message-ttl': expirationMs,
      },
    });

    await channel.assertQueue(readyQueue, { durable: true });
    await channel.bindQueue(delayQueue, exchange, delayRoutingKey);
    await channel.bindQueue(readyQueue, exchange, readyRoutingKey);
  };

};