import { Injectable } from '@nestjs/common';
import { User } from '../entities/user.entity';
import { CoreMapper } from '@src/core/mappers/core.mapper';
import { UserDto } from '../dto/user.dto';
import { CreateUserDto } from '../dto/create-user.dto';

@Injectable()
export class UserMapper extends CoreMapper<User, UserDto, CreateUserDto> {
  entityToDto(entity: User): UserDto {
    return {
      id: entity.id,
      email: entity.email,
      fullName: entity.fullName,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt ?? undefined,
    };
  };

  dtoToEntity(dto: CreateUserDto): Partial<User> {
    const entity = new User();

    entity.email = dto.email;
    entity.fullName = dto.fullName;

    return entity;
  };

}
