import { Column, Entity, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { AppointmentStatus } from '../enums/appointment-status.enum';
import { CoreEntity } from '@core/entities/core.entity';
import { User } from '@modules/users/entities/user.entity';
import { AppointmentService } from './appointment-service.entity';


@Entity({ name: 'appointments' })
export class Appointment extends CoreEntity {

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => User, (user) => user.appointments)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'start_time' })
  startTime: Date;

  @Column({ name: 'end_time' })
  endTime: Date;

  @Column({name: 'status', type: 'varchar', length: 32})
  status: AppointmentStatus;

  @Column({ name: 'total_duration_minutes', type: 'int' })
  totalDurationInMinutes: number;

  @OneToMany(() => AppointmentService, (appointmentService) => appointmentService.appointment)
  appointmentServices: AppointmentService[];

};