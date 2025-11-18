import { IsIn, IsOptional } from 'class-validator';

export class AppointmentsQueryDto {
  @IsOptional()
  @IsIn(['upcoming', 'past'])
  status?: 'upcoming' | 'past';
}

