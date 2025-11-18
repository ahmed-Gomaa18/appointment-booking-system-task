import { CoreMapper } from "@src/core/mappers/core.mapper";
import { Appointment } from "../entities/appointment.entity";
import { AppointmentDto } from "../dto/appointment.dto";
import { CreateAppointmentDto } from "../dto/create-appointment.dto";
import { AppointmentStatus } from "../enums/appointment-status.enum";

export class AppointmentMapper extends CoreMapper<Appointment, AppointmentDto, CreateAppointmentDto> {
    entityToDto(entity: Appointment): AppointmentDto {
        return {
            id: entity.id,
            userId: entity.userId,
            startTime: entity.startTime,
            endTime: entity.endTime,
            status: entity.status,
            totalDurationInMinutes: entity.totalDurationInMinutes, 
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt ?? undefined,
            services: entity['services']
        };  
    };

    dtoToEntity(dto: CreateAppointmentDto): Partial<Appointment> {
        const entity = new Appointment();

        entity.userId = dto.userId;
        entity.startTime = new Date(dto.startTime);
        entity.endTime = new Date(entity.startTime.getTime() + dto.totalDurationInMinutes * 60 * 1000);
        entity.status = AppointmentStatus.PENDING_PAYMENT,
        entity.totalDurationInMinutes = dto.totalDurationInMinutes;

        return entity;
    };

    perpareUserAppointments(entity: Appointment[]): AppointmentDto[] {
        return entity.map((appointment) => ({
            id: appointment.id,
            userId: appointment.userId,
            startTime: appointment.startTime,
            endTime: appointment.endTime,
            status: appointment.status,
            totalDurationInMinutes: appointment.totalDurationInMinutes,
            createdAt: appointment.createdAt,
            updatedAt: appointment.updatedAt ?? undefined,
            services: appointment?.appointmentServices?.map((appointmentService) => appointmentService?.service),
        }));
    }
}