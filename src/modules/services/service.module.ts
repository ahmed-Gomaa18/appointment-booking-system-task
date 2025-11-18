import { Module } from '@nestjs/common';
import { ServiceController } from './controllers/service.controller';
import { ServiceCatalogService } from './services/service-catalog.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Service } from './entities/service.entity';
import { RedisModule } from '@modules/common/redis/redis.module';
import { ServiceMapper } from './mappers/service.mapper';

@Module({
  imports: [
    TypeOrmModule.forFeature([Service]), 
    RedisModule
  ],
  controllers: [ServiceController],
  providers: [ServiceCatalogService, ServiceMapper],
  exports: [ServiceCatalogService],
})
export class ServiceModule {}
