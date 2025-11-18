import { BadRequestException, Injectable } from "@nestjs/common";
import { Service } from "@src/modules/services/entities/service.entity";

@Injectable()
export class AppointmentUtils {
    validateStartTime(startTime: Date): void {
        if (startTime < new Date()) throw new BadRequestException('Start time must be in the future');
    };
    
    calculateTotalDurationInMinutes(
        services: Pick<Service, 'durationInMinutes'>[],
      ): number {
        return services.reduce((total, service) => total + (service.durationInMinutes ?? 0), 0);
    };

}