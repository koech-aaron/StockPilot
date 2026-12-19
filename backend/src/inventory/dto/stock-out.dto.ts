import {
    IsInt,
    IsOptional,
    IsString,
    Min,
    MaxLength,
    IsNotEmpty,
} from 'class-validator'

export class StockOutDto{
    @IsInt()
    @Min(1)
    quantity:number;

    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(255)
    note?:string;
}