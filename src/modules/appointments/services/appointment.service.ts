import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Appointment } from '@modules/appointments/entities/appointment.entity';
import { User } from '@modules/users/entities/user.entity';
import { CreateAppointmentDto } from '../dto/create-appointment.dto';
import { AppointmentsQueryDto } from '../../users/dto/get-appointments.query';
import { AppointmentStatus } from '../enums/appointment-status.enum';
import { RabbitMQService } from '@modules/common/rabbitmq/rabbitmq.service';
import { ServiceCatalogService } from '@modules/services/services/service-catalog.service';
import { AppointmentService as AppointmentServiceEntity } from '../entities/appointment-service.entity';
import { AppointmentUtils } from '@modules/appointments/utils/appointment.util';
import { AppointmentDto } from '../dto/appointment.dto';
import { AppointmentMapper } from '../mappers/appointment.mapper';
import type { UUID } from 'crypto';

@Injectable()
export class AppointmentService {

  constructor(
    @InjectRepository(Appointment)
    private readonly appointmentRepository: Repository<Appointment>,
    @InjectRepository(AppointmentServiceEntity)
    private readonly appointmentServiceRepository: Repository<AppointmentServiceEntity>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly rabbitMQService: RabbitMQService,
    private readonly serviceCatalogService: ServiceCatalogService,
    private readonly appointmentUtils: AppointmentUtils,
    private readonly appointmentMapper: AppointmentMapper,
  ) {}


  async create(createAppointmentDto: CreateAppointmentDto): Promise<AppointmentDto> {
    const user = await this.userRepository.findOne({ where: { id: createAppointmentDto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const services = await this.serviceCatalogService.findByIds(createAppointmentDto.serviceIds);
    if (services.length !== createAppointmentDto.serviceIds.length) throw new NotFoundException('Service not found');

    const startTime = new Date(createAppointmentDto.startTime);
    this.appointmentUtils.validateStartTime(startTime);
    
    const totalDuration = this.appointmentUtils.calculateTotalDurationInMinutes(services);
    const endTime = new Date(startTime.getTime() + totalDuration * 60 * 1000);
    createAppointmentDto.totalDurationInMinutes = totalDuration;

    await this.ensureNoConflicts(createAppointmentDto.serviceIds, startTime, endTime);

    const savedAppointment = await this.appointmentRepository.manager.transaction(
      async (manager: EntityManager) => {
        const newAppointment = await manager.save(this.appointmentMapper.dtoToEntity(createAppointmentDto));

        const newAppointmentServices = services.map(service => this.appointmentServiceRepository.create({
          appointmentId: newAppointment.id,
          serviceId: service.id,
        }));
        await manager.save(newAppointmentServices);
        
        return newAppointment as Appointment;
      },
    );

    await this.rabbitMQService.publishDelay(Buffer.from(JSON.stringify({ appointmentId: savedAppointment.id })));

    savedAppointment['services'] = services;
    return this.appointmentMapper.entityToDto(savedAppointment);
  };

  async getUserAppointments( userId: UUID, query: AppointmentsQueryDto ): Promise<AppointmentDto[]> {
    const qb = this.appointmentRepository
      .createQueryBuilder('appointment')
      .leftJoinAndSelect('appointment.appointmentServices', 'appointmentService')
      .leftJoinAndSelect('appointmentService.service', 'service')
      .where('appointment.userId = :userId', { userId })
      .andWhere('appointment.status = :status', {
        status: AppointmentStatus.CONFIRMED,
      })
      .orderBy('appointment.startTime', 'ASC');

    if (query.status === 'upcoming') {
      qb.andWhere('appointment.startTime >= :now', { now: new Date() });
    } else if (query.status === 'past') {
      qb.andWhere('appointment.startTime < :now', { now: new Date() });
    }

    const appointments = await qb.getMany();
    return this.appointmentMapper.perpareUserAppointments(appointments);
  };

  async cancelPendingAppointment(appointmentId: string): Promise<boolean> {
    const result = await this.appointmentRepository.update(
      { id: appointmentId, status: AppointmentStatus.PENDING_PAYMENT },
      { status: AppointmentStatus.CANCELLED },
    );
    return result.affected === 1;
  };

  async confirm(appointmentId: UUID, userId: UUID): Promise<string> {
    const appointment = await this.appointmentRepository.findOne({ where: { id: appointmentId, userId } });
    if (!appointment) throw new NotFoundException('Appointment not found');
    if (appointment.status !== AppointmentStatus.PENDING_PAYMENT) 
      throw new BadRequestException('Appointment is not pending payment yet');
    appointment.status = AppointmentStatus.CONFIRMED;
    await this.appointmentRepository.save(appointment);
    return 'Appointment confirmed successfully';
  };

  private async ensureNoConflicts(
    serviceIds: string[],
    start: Date,  
    end: Date,
  ): Promise<void> {
    const exists = await this.appointmentRepository
      .createQueryBuilder('appointment')
      .innerJoin('appointment.appointmentServices', 'appointmentService')
      .where('appointmentService.serviceId IN (:...serviceIds)', { serviceIds })
      .andWhere('appointment.startTime <= :end', { end })
      .andWhere('appointment.endTime >= :start', { start })
      .andWhere('appointment.status IN (:...statuses)', {
        statuses: [
          AppointmentStatus.PENDING_PAYMENT,
          AppointmentStatus.CONFIRMED,
        ],
      })
      .getExists();

    if (exists) throw new ConflictException('Service already booked for requested slot');
  };

}
