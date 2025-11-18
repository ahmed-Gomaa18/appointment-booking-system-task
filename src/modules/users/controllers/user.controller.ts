import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { UserService } from '../services/user.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import type { UUID } from 'crypto';
import { UserDto } from '../dto/user.dto';
import { AppointmentDto } from '@src/modules/appointments/dto/appointment.dto';
import { AppointmentsQueryDto } from '../dto/get-appointments.query';


@Controller({
  path: 'users',
  version: '1',
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  findAll(): Promise<UserDto[]> {
    return this.userService.findAll();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  findOne(@Param('id', ParseUUIDPipe) id: UUID): Promise<UserDto> {
    return this.userService.findOne(id);
  }

  @Get(':id/appointments')
  @HttpCode(HttpStatus.OK)
  getAppointments(
    @Param('id', ParseUUIDPipe) id: UUID,
    @Query() query: AppointmentsQueryDto,
  ): Promise<AppointmentDto[]> {
    return this.userService.getAppointments(id, query);
  } 

  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  update(@Param('id', ParseUUIDPipe) id: UUID, @Body() updateUserDto: UpdateUserDto): Promise<UserDto> {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: UUID): Promise<void> {
    return this.userService.remove(id);
  }
}
