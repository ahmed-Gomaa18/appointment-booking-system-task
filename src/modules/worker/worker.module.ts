import { Module } from '@nestjs/common';
import { AppointmentModule } from '@modules/appointments/appointment.module';
import { WorkerService } from './worker.service';
import { RabbitMQModule } from '@modules/common/rabbitmq/rabbitmq.module';

@Module({
  imports: [AppointmentModule, RabbitMQModule],
  providers: [WorkerService],
})
export class WorkerModule {}
