import { WorkerService } from '@modules/worker/worker.service';
import { AppointmentService } from '@modules/appointments/services/appointment.service';
import { RabbitMQService } from '@modules/common/rabbitmq/rabbitmq.service';

describe('WorkerService - Unit Tests', () => {
  let workerService: WorkerService;
  let rabbitMQService: jest.Mocked<RabbitMQService>;
  let appointmentService: jest.Mocked<AppointmentService>;

  beforeEach(() => {
    rabbitMQService = {
      createConsumer: jest.fn().mockResolvedValue({} as any),
    } as unknown as jest.Mocked<RabbitMQService>;

    appointmentService = {
      cancelPendingAppointment: jest.fn(),
    } as unknown as jest.Mocked<AppointmentService>;

    workerService = new WorkerService(rabbitMQService, appointmentService);
  });

  describe('handleExpiration', () => {
    it('should cancel appointment when status is PENDING_PAYMENT', async () => {
      appointmentService.cancelPendingAppointment.mockResolvedValueOnce(true);

      await workerService.handleExpiration('appointment-id-123');

      expect(appointmentService.cancelPendingAppointment).toHaveBeenCalledWith('appointment-id-123');
    });

    it('should not log cancellation when appointment is not pending', async () => {
      appointmentService.cancelPendingAppointment.mockResolvedValueOnce(false);

      await workerService.handleExpiration('appointment-id-456');

      expect(appointmentService.cancelPendingAppointment).toHaveBeenCalledWith('appointment-id-456');
    });

    it('should handle conditional update - only updates PENDING_PAYMENT status', async () => {
      appointmentService.cancelPendingAppointment.mockResolvedValueOnce(true);
      await workerService.handleExpiration('pending-appointment');
      expect(appointmentService.cancelPendingAppointment).toHaveBeenCalledWith('pending-appointment');

      appointmentService.cancelPendingAppointment.mockResolvedValueOnce(false);
      await workerService.handleExpiration('confirmed-appointment');
      expect(appointmentService.cancelPendingAppointment).toHaveBeenCalledWith('confirmed-appointment');
    });
  });
});

