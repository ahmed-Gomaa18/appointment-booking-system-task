import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { RabbitMQService } from '@modules/common/rabbitmq/rabbitmq.service';
import { AppointmentService } from '@modules/appointments/services/appointment.service';

@Injectable()
export class WorkerService implements OnModuleInit {
  private readonly logger = new Logger(WorkerService.name);

  constructor(
    private readonly rabbitMqService: RabbitMQService,
    private readonly appointmentService: AppointmentService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.rabbitMqService.createConsumer(async (message) => {
      const { appointmentId } = message;
      await this.handleExpiration(appointmentId);
    });
  }

  async handleExpiration(appointmentId: string): Promise<void> {
    const cancelled = await this.appointmentService.cancelPendingAppointment(
      appointmentId,
    );
    if (cancelled) {
      this.logger.log(`Appointment ${appointmentId} cancelled`);
    }
  }
}

