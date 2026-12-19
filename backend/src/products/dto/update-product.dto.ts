import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsNumber,
    IsInt,
    Min,
    MaxLength,
} from 'class-validator';
import {Type} from 'class-transformer';

export class UpdateProductDto{
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name?:string;

    @IsOptional()
     @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    sku?:string;

    @IsOptional()
    @IsString()
    @MaxLength(500)
    description?:string;

    @IsOptional()
    @Type(()=>Number)
    @IsNumber({maxDecimalPlaces:2})
    @Min(0)
    price?:number;

     @IsOptional()
    @Type(()=>Number)
    @IsInt()
    @Min(0)
    quantity?:number;

    @IsOptional()
    @Type(()=>Number)
    @IsInt()
    @Min(0)
    reorderLevel?:number;
}