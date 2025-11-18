import { Controller, Get, Post, Body, Patch, Param, Delete, HttpStatus, HttpCode, ParseUUIDPipe } from '@nestjs/common';
import { CreateServiceDto } from '../dto/create-service.dto';
import { UpdateServiceDto } from '../dto/update-service.dto';
import { ServiceCatalogService } from '../services/service-catalog.service';
import { ServiceDto } from '../dto/service.dto';
import type { UUID } from 'crypto';

@Controller({
  path: 'services',
  version: '1',
})
export class ServiceController {
  constructor(private readonly serviceCatalogService: ServiceCatalogService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createServiceDto: CreateServiceDto) {
    return this.serviceCatalogService.create(createServiceDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(): Promise<ServiceDto[]> {
    return this.serviceCatalogService.findAll();
  };

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id', ParseUUIDPipe) id: UUID): Promise<ServiceDto> {
    return this.serviceCatalogService.findOne(id);
  };

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(@Param('id', ParseUUIDPipe) id: UUID, @Body() updateServiceDto: UpdateServiceDto): Promise<ServiceDto> {
    return this.serviceCatalogService.update(id, updateServiceDto);
  };

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.serviceCatalogService.remove(id);
  };

}