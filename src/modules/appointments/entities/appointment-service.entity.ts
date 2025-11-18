import { Entity, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { Appointment } from './appointment.entity';
import { Service } from '@modules/services/entities/service.entity';

@Entity({ name: 'appointment_services' })
export class AppointmentService {

    @PrimaryColumn({ name: 'appointment_id', type: 'uuid' })
    appointmentId: string;

    @PrimaryColumn({ name: 'service_id', type: 'uuid' })
    serviceId: string;

    @ManyToOne(() => Appointment, (appointment) => appointment.appointmentServices)
    @JoinColumn({ name: 'appointment_id' })
    appointment: Appointment;

    @ManyToOne(() => Service, (service) => service.appointmentServices)
    @JoinColumn({ name: 'service_id' })
    service: Service;   

}