import { Test, TestingModule } from '@nestjs/testing';
import { ServiceCatalogService } from '@modules/services/services/service-catalog.service';
import { RedisService } from '@modules/common/redis/redis.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from '@modules/services/entities/service.entity';
import { ServiceMapper } from '@modules/services/mappers/service.mapper';

describe('Service Cache', () => {
  let serviceCatalogService: ServiceCatalogService;
  let redisService: jest.Mocked<RedisService>;
  let serviceRepository: jest.Mocked<Repository<Service>>;

  const mockServiceMapper = {
    dtoToEntity: jest.fn(),
    entityToDto: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ServiceCatalogService,
        {
          provide: getRepositoryToken(Service),
          useValue: {
            find: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {
            getService: jest.fn(),
            setService: jest.fn(),
          },
        },
        {
          provide: ServiceMapper,
          useValue: mockServiceMapper,
        },
      ],
    }).compile();

    serviceCatalogService = module.get<ServiceCatalogService>(ServiceCatalogService);
    redisService = module.get(RedisService);
    serviceRepository = module.get(getRepositoryToken(Service));
  });

  it('should fetch from cache on cache hit', async () => {
    const cachedService: any = {
      id: 'service-1',
      name: 'Cached Service',
      durationInMinutes: 30,
      price: '50.00',
      appointments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    redisService.getService.mockResolvedValue(cachedService);

    const result = await serviceCatalogService.findByIds(['service-1']);

    expect(redisService.getService).toHaveBeenCalledWith('service-1');
    expect(serviceRepository.find).not.toHaveBeenCalled();
    expect(result).toEqual([cachedService]);
  });

  it('should populate cache on cache miss', async () => {
    const serviceFromDb: any = {
      id: 'service-2',
      name: 'New Service',
      durationInMinutes: 45,
      price: '75.00',
      appointments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    redisService.getService.mockResolvedValue(null);
    serviceRepository.find.mockResolvedValue([serviceFromDb]);

    const result = await serviceCatalogService.findByIds(['service-2']);

    expect(redisService.getService).toHaveBeenCalledWith('service-2');
    expect(serviceRepository.find).toHaveBeenCalled();
    expect(redisService.setService).toHaveBeenCalledWith(serviceFromDb);
    expect(result).toEqual([serviceFromDb]);
  });

  it('should handle mixed cache hits and misses', async () => {
    const cachedService: any = {
      id: 'service-1',
      name: 'Cached',
      durationInMinutes: 30,
      price: '50.00',
      appointments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const dbService: any = {
      id: 'service-2',
      name: 'From DB',
      durationInMinutes: 45,
      price: '75.00',
      appointments: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    redisService.getService
      .mockResolvedValueOnce(cachedService)
      .mockResolvedValueOnce(null);
    serviceRepository.find.mockResolvedValue([dbService]);

    const result = await serviceCatalogService.findByIds(['service-1', 'service-2']);

    expect(redisService.getService).toHaveBeenCalledTimes(2);
    expect(serviceRepository.find).toHaveBeenCalled();
    expect(redisService.setService).toHaveBeenCalledWith(dbService);
    expect(result).toHaveLength(2);
    expect(result).toContainEqual(cachedService);
    expect(result).toContainEqual(dbService);
  });
});

