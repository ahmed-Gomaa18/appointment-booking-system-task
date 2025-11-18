import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from '@modules/appointments/entities/appointment.entity';
import { Service } from '@modules/services/entities/service.entity';
import { User } from '@modules/users/entities/user.entity';
import { AppointmentService } from './services/appointment.service';
import { AppointmentsController } from './controllers/appointment.controller';
import { ServiceModule } from '../services/service.module';
import { AppointmentService as AppointmentServiceEntity } from './entities/appointment-service.entity';
import { RedisModule } from '@modules/common/redis/redis.module';
import { RabbitMQModule } from '@modules/common/rabbitmq/rabbitmq.module';
import { AppointmentUtils } from './utils/appointment.util';
import { AppointmentMapper } from './mappers/appointment.mapper';


@Module({
  imports: [
    TypeOrmModule.forFeature([Appointment, AppointmentServiceEntity, Service, User]),
    ServiceModule,
    RedisModule,
    RabbitMQModule,
  ],
  controllers: [AppointmentsController],
  providers: [AppointmentService, AppointmentUtils, AppointmentMapper],
  exports: [AppointmentService],
})
export class AppointmentModule {}

