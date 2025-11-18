import { BadRequestException } from '@nestjs/common';
import { ArrayNotEmpty, IsArray, IsISO8601, IsUUID } from 'class-validator';

export class CreateAppointmentDto {
  @IsUUID()
  userId: string;

  @IsArray()
  @ArrayNotEmpty()
  @IsUUID(undefined, { each: true })
  serviceIds: string[];

  @IsISO8601()
  @NotBeforeNow()
  startTime: string;

  totalDurationInMinutes: number;
  
}

function NotBeforeNow(): (target: CreateAppointmentDto, propertyKey: "startTime") => void {
  return (target: CreateAppointmentDto, propertyKey: "startTime") => {
    if (new Date(target[propertyKey]) < new Date()) {
      throw new BadRequestException('Start time must be in the future');
    }
  };
}

