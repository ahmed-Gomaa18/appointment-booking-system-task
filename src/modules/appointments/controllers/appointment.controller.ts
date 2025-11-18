import { Body, Controller, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { AppointmentService } from '@modules/appointments/services/appointment.service';
import { CreateAppointmentDto } from '@modules/appointments/dto/create-appointment.dto';
import type { UUID } from 'crypto';

@Controller({
  path: 'appointments',
  version: '1',
})
export class AppointmentsController {
  constructor(private readonly appointmentService: AppointmentService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createAppointmentDto: CreateAppointmentDto) {
    return this.appointmentService.create(createAppointmentDto);
  }

  @Post(':appointmentId/users/:userId/confirm')
  @HttpCode(HttpStatus.OK)
  confirm(@Param('appointmentId', ParseUUIDPipe) appointmentId: UUID, @Param('userId', ParseUUIDPipe) userId: UUID) {
    return this.appointmentService.confirm(appointmentId, userId);
  }
}

