import { DataSource, DataSourceOptions } from "typeorm";
import * as dotenv from 'dotenv';
import { Appointment } from "@modules/appointments/entities/appointment.entity";
import { AppointmentService } from "@modules/appointments/entities/appointment-service.entity";
import { Service } from "@modules/services/entities/service.entity";
import { User } from "@modules/users/entities/user.entity";

dotenv.config(); 


export const dataSourceOptions: DataSourceOptions = {
    type: 'postgres',
    host: process.env.DATABASE_HOST as string,
    port: parseInt(process.env.DATABASE_PORT as string, 10) || 5240,
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    entities: [ Appointment, AppointmentService, Service, User ],
    migrations: ['dist/db/migrations/*.js'],
    logging: process.env.NODE_ENV === 'development',
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;