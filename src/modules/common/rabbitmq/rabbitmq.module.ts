import { Module } from '@nestjs/common';
import { RabbitMQService } from './rabbitmq.service';
import { RabbitMQConfig } from './rabbitmq.config';

@Module({
  providers: [RabbitMQService, RabbitMQConfig],
  exports: [RabbitMQService],
})
export class RabbitMQModule {}