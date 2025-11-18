import { ServiceDto } from "@src/modules/services/dto/service.dto";
import { AppointmentStatus } from "../enums/appointment-status.enum";

export class AppointmentDto {
    id: string;
    userId: string;
    startTime: Date;
    endTime: Date;
    status: AppointmentStatus;
    totalDurationInMinutes: number;
    services: ServiceDto[];
    createdAt: Date;
    updatedAt?: Date;
}