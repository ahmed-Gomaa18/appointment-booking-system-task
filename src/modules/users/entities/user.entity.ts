import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Appointment } from '@modules/appointments/entities/appointment.entity';
import { CoreEntity } from '@core/entities/core.entity';

@Entity({ name: 'users' })
export class User extends CoreEntity {

    @Column({ unique: true })
    email: string;

    @Column({ name: 'full_name' })
    fullName: string;

    @OneToMany(() => Appointment, (appointment) => appointment.user)
    appointments: Appointment[];

}
