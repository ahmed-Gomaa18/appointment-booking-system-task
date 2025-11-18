import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from "../db/data-source";
import { AppointmentModule } from '@modules/appointments/appointment.module';
import { AppConfiguration } from '@config/app-configuration';
import { WorkerModule } from '@modules/worker/worker.module';
import { ServiceModule } from '@modules/services/service.module';
import { UserModule } from '@modules/users/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [AppConfiguration],
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    AppointmentModule,
    ServiceModule,
    UserModule,
    WorkerModule,
  ],
})
export class AppModule {}
