import { Column, Entity, OneToMany } from 'typeorm';
import { CoreEntity } from '@core/entities/core.entity';
import { AppointmentService } from '@modules/appointments/entities/appointment-service.entity';
  
@Entity({ name: 'services' })
export class Service extends CoreEntity {
    @Column()
    name: string;

    @Column({ name: 'duration_in_minutes', type: 'int' })
    durationInMinutes: number;

    @Column({ type: 'numeric', precision: 10, scale: 2 })
    price: string;

    @OneToMany(() => AppointmentService, (appointmentService) => appointmentService.service)
    appointmentServices: AppointmentService[];
}