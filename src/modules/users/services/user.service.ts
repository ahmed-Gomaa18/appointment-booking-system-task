import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { User } from '../entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserMapper } from '../mappers/user.mapper';
import { UserDto } from '../dto/user.dto';
import type { UUID } from 'crypto';
import { AppointmentService } from '@src/modules/appointments/services/appointment.service';
import { AppointmentsQueryDto } from '../dto/get-appointments.query';
import { AppointmentDto } from '@src/modules/appointments/dto/appointment.dto';

@Injectable()
export class UserService {
  
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly userMapper: UserMapper,
    private readonly appointmentService: AppointmentService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<UserDto> {
    const user = this.userMapper.dtoToEntity(createUserDto);
    const savedUser = await this.userRepository.save(user);
    return this.userMapper.entityToDto(savedUser);
  }
  
  async getAppointments(id: UUID, query: AppointmentsQueryDto): Promise<AppointmentDto[]> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.appointmentService.getUserAppointments(id, query);
  } 

  async findAll(): Promise<UserDto[]> {
    const users = await this.userRepository.find();
    return users.map(user => this.userMapper.entityToDto(user));
  }

  async findOne(id: UUID): Promise<UserDto> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    return this.userMapper.entityToDto(user);
  }

  async update(id: UUID, updateUserDto: UpdateUserDto): Promise<UserDto> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    const updatedUser = Object.assign(user, updateUserDto);
    return this.userMapper.entityToDto(await this.userRepository.save(updatedUser));
  }

  async remove(id: UUID): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    await this.userRepository.remove(user);
  }
}
