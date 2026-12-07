import {
    IsInt,
    IsOptional,
    IsString,
    Min,
    MaxLength,
} from 'class-validator'

export class StockOutDto{
    @IsInt()
    @Min(1)
    quantity:number;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    note?:string;
}