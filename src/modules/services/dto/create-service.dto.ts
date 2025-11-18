import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateServiceDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    @MaxLength(255)
    name: string;

    @IsNotEmpty()
    @IsNumber()
    @Min(5)
    durationInMinutes: number;

    @IsNotEmpty()      
    @IsNumber()
    @IsPositive()
    price: string;
}
