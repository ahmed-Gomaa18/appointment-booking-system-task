import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Service } from '@modules/services/entities/service.entity';
import { RedisService } from '@modules/common/redis/redis.service';
import { ServiceMapper } from '../mappers/service.mapper';
import { CreateServiceDto } from '../dto/create-service.dto';
import { ServiceDto } from '../dto/service.dto';
import { UpdateServiceDto } from '../dto/update-service.dto';
import type { UUID } from 'crypto';

@Injectable()
export class ServiceCatalogService {
  constructor(
    @InjectRepository(Service)
    private readonly serviceRepository: Repository<Service>,
    private readonly redisService: RedisService,
    private readonly serviceMapper: ServiceMapper,
  ) {}

  async create(createServiceDto: CreateServiceDto): Promise<ServiceDto> {
    const service = this.serviceMapper.dtoToEntity(createServiceDto);
    return this.serviceMapper.entityToDto(await this.serviceRepository.save(service));
  };

  async findAll(): Promise<Service[]> {
    return this.serviceRepository.find();
  };

  async findOne(id: string): Promise<ServiceDto> {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Service not found');
    
    return this.serviceMapper.entityToDto(service);
  };

  async update(id: UUID, updateServiceDto: UpdateServiceDto): Promise<ServiceDto> {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Service not found');
    
    const updatedService = Object.assign(service, updateServiceDto);
    return this.serviceMapper.entityToDto(await this.serviceRepository.save(updatedService));

  };

  async remove(id: UUID): Promise<void> {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Service not found');
    
    await this.serviceRepository.remove(service);
  };

  async findByIds(serviceIds: string[]): Promise<Service[]> {
    try{
    const services: Service[] = [];
    const misses: string[] = [];

    for (const id of serviceIds) {
      const cached = await this.redisService.getService(id);
      if (cached) {
        services.push(cached);
      } else {
        misses.push(id);
      }
    }

    if (misses.length) {
      const fetched = await this.serviceRepository.find({
        where: { id: In(misses) },
      });

      for (const service of fetched) {
        await this.redisService.setService(service);
        services.push(service);
      }
    }

    return services;
    } catch (error) {
      console.error(error);
      throw new NotFoundException('Service not found');
    }
  };

}