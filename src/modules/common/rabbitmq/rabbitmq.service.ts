import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RabbitMQConfig } from '@modules/common/rabbitmq/rabbitmq.config';
import { ConsumeMessage, Replies } from 'amqplib';
@Injectable()
export class RabbitMQService {
  private readonly logger = new Logger(RabbitMQService.name);
  
  constructor(
    private readonly rabbitMQConfig: RabbitMQConfig,
    private readonly configService: ConfigService,
  ) {}

  async publishDelay(payload: Buffer): Promise<void> {

    const channel = await this.rabbitMQConfig.getPublisherChannel();

    const exchange = this.configService.get<string>('rabbitmq.exchange') as string;
    const routingKey = this.configService.get<string>('rabbitmq.delayRoutingKey') as string;

    await new Promise<void>((resolve, reject) => {
      channel.publish(
        exchange,
        routingKey,
        payload,
        { persistent: true },
        (err) => {
          if (err) reject(err);
          resolve();
        }
      );
    });

  };


  async createConsumer(
    onMessage: (message: any) => Promise<void>
  ): Promise<Replies.Consume> {

    const channel = await this.rabbitMQConfig.createConsumerChannel();

    const queue = this.configService.get<string>('rabbitmq.readyQueue') as string;

    return channel.consume(queue, async (msg: ConsumeMessage) => {
      try {
        if (!msg) return;
        const payload = JSON.parse(msg.content.toString());
        await onMessage(payload);
        channel.ack(msg);
      } catch (error) {
        this.logger.error('Worker message failure', error.stack);
        channel.nack(msg, false, false);
      };
    });
  };

};