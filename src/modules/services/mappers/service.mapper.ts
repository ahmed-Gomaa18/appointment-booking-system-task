import { CoreMapper } from "@src/core/mappers/core.mapper";
import { Service } from "../entities/service.entity";
import { ServiceDto } from "../dto/service.dto";
import { CreateServiceDto } from "../dto/create-service.dto";
import { Injectable } from "@nestjs/common";

@Injectable()
export class ServiceMapper extends CoreMapper<Service, ServiceDto, CreateServiceDto> {
    entityToDto(entity: Service): ServiceDto {
        return {
            id: entity.id,
            name: entity.name,
            durationInMinutes: entity.durationInMinutes,
            price: entity.price,
            createdAt: entity.createdAt,
            updatedAt: entity.updatedAt ?? undefined,
        };
    };

    dtoToEntity(dto: CreateServiceDto): Partial<Service> {
        const entity = new Service();

        entity.name = dto.name;
        entity.durationInMinutes = dto.durationInMinutes;
        entity.price = dto.price;

        return entity;
    };
}