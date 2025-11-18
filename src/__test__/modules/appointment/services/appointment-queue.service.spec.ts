import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentService } from '@modules/appointments/services/appointment.service';
import { RabbitMQService } from '@modules/common/rabbitmq/rabbitmq.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Appointment } from '@modules/appointments/entities/appointment.entity';
import { AppointmentService as AppointmentServiceEntity } from '@modules/appointments/entities/appointment-service.entity';
import { User } from '@modules/users/entities/user.entity';
import { ServiceCatalogService } from '@modules/services/services/service-catalog.service';
import { AppointmentUtils } from '@modules/appointments/utils/appointment.util';
import { AppointmentMapper } from '@modules/appointments/mappers/appointment.mapper';

describe('Appointment Queue Service', () => {
  let appointmentService: AppointmentService;
  let rabbitMQService: jest.Mocked<RabbitMQService>;

  const mockAppointmentRepository = {
    manager: {
      transaction: jest.fn(),
    },
    createQueryBuilder: jest.fn(),
  };

  const mockAppointmentServiceRepository = {
    create: jest.fn(),
  };

  const mockUserRepository = {
    findOne: jest.fn(),
  };

  const mockServiceCatalogService = {
    findByIds: jest.fn(),
  };

  const mockAppointmentUtils = {
    validateStartTime: jest.fn(),
    calculateTotalDurationInMinutes: jest.fn(),
  };

  const mockAppointmentMapper = {
    dtoToEntity: jest.fn(),
    entityToDto: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentService,
        {
          provide: getRepositoryToken(Appointment),
          useValue: mockAppointmentRepository,
        },
        {
          provide: getRepositoryToken(AppointmentServiceEntity),
          useValue: mockAppointmentServiceRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: RabbitMQService,
          useValue: {
            publishDelay: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: ServiceCatalogService,
          useValue: mockServiceCatalogService,
        },
        {
          provide: AppointmentUtils,
          useValue: mockAppointmentUtils,
        },
        {
          provide: AppointmentMapper,
          useValue: mockAppointmentMapper,
        },
      ],
    }).compile();

    appointmentService = module.get<AppointmentService>(AppointmentService);
    rabbitMQService = module.get(RabbitMQService);
  });

  it('should dispatch job to queue when creating appointment', async () => {
    const createDto = {
      userId: 'user-123',
      serviceIds: ['service-1'],
      startTime: new Date(Date.now() + 86400000).toISOString(),
    };

    const mockUser = { id: 'user-123' };
    const mockServices = [{ id: 'service-1', durationInMinutes: 30 }];
    const mockAppointment = { id: 'appointment-123', ...createDto };

    mockUserRepository.findOne.mockResolvedValue(mockUser);
    mockServiceCatalogService.findByIds.mockResolvedValue(mockServices);
    mockAppointmentUtils.calculateTotalDurationInMinutes.mockReturnValue(30);
    mockAppointmentRepository.manager.transaction.mockImplementation(async (callback) => {
      return callback({
        save: jest.fn().mockResolvedValue(mockAppointment),
      });
    });
    mockAppointmentServiceRepository.create.mockReturnValue({});
    mockAppointmentMapper.dtoToEntity.mockReturnValue(mockAppointment);
    mockAppointmentMapper.entityToDto.mockReturnValue(mockAppointment);

    const mockQueryBuilder = {
      innerJoin: jest.fn(),
      where: jest.fn(),
      andWhere: jest.fn(),
      getExists: jest.fn().mockResolvedValue(false),
    };

    mockQueryBuilder.innerJoin.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.where.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.andWhere.mockReturnValue(mockQueryBuilder);

    mockAppointmentRepository.createQueryBuilder.mockReturnValue(
      mockQueryBuilder,
    );

    await appointmentService.create(createDto as any);

    expect(rabbitMQService.publishDelay).toHaveBeenCalledTimes(1);
    const callArgs = rabbitMQService.publishDelay.mock.calls[0][0];
    const payload = JSON.parse(callArgs.toString());
    expect(payload).toHaveProperty('appointmentId', 'appointment-123');
  });
});

