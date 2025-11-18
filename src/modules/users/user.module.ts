import { Module } from '@nestjs/common';
import { UserService } from './services/user.service';
import { UserController } from './controllers/user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserMapper } from './mappers/user.mapper';
import { AppointmentModule } from '@modules/appointments/appointment.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), AppointmentModule],
  controllers: [UserController],
  providers: [UserService, UserMapper],
})
export class UserModule {}
