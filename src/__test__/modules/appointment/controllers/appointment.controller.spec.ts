import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsController } from '@modules/appointments/controllers/appointment.controller';
import { AppointmentService } from '@modules/appointments/services/appointment.service';
import { AppointmentStatus } from '@modules/appointments/enums/appointment-status.enum';
import { CreateAppointmentDto } from '@src/modules/appointments/dto/create-appointment.dto';

describe('AppointmentController', () => {
  let controller: AppointmentsController;
  let service : AppointmentService;
  beforeAll(async () => {
    const mockAppointmentService = {
      create: jest.fn(),
      confirm: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppointmentsController],
      providers: [
        {
          provide: AppointmentService,
          useValue: mockAppointmentService,
        },
      ],
    }).compile();

    service = module.get<AppointmentService>(AppointmentService);
    controller = module.get<AppointmentsController>(AppointmentsController);
  });

  afterAll(async () => {
    jest.clearAllMocks();
  });

  describe('POST /v1/appointments', () => {
    it('should create an appointment successfully', async () => {
      const createDto = {
        userId: '123e4567-e89b-12d3-a456-426614174000',
        serviceIds: ['123e4567-e89b-12d3-a456-426614174001'],
        startTime: new Date(Date.now() + 86400000).toISOString(),
      };

      const mockResponse = {
        id: 'appointment-123',
        userId: createDto.userId,
        status: AppointmentStatus.PENDING_PAYMENT,
        startTime: createDto.startTime,
        endTime: new Date(),
        totalDurationInMinutes: 30,
        createdAt: new Date(),
        services: [],
      };
      jest.spyOn(service, 'create').mockResolvedValue(mockResponse as any);

      const response = await controller.create(createDto as CreateAppointmentDto);

      expect(service.create).toHaveBeenCalledWith(createDto);
      expect(response).toEqual(mockResponse);
    });
  });

  describe('POST /v1/appointments/:appointmentId/users/:userId/confirm', () => {
    it('should confirm an appointment', async () => {
      const appointmentId = '123e4567-e89b-12d3-a456-426614174002';
      const userId = '123e4567-e89b-12d3-a456-426614174000';

      jest.spyOn(service, 'confirm').mockResolvedValue('Appointment confirmed successfully');

      const response = await controller.confirm(appointmentId, userId);

      expect(service.confirm).toHaveBeenCalledWith(appointmentId, userId);
      expect(response).toBe('Appointment confirmed successfully');
    });
  });
});

