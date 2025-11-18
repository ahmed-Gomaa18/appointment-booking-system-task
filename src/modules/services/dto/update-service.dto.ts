import { IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateServiceDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsNumber()
    price?: number;

    @IsOptional()
    @IsNumber()
    durationInMinutes?: number;
}
