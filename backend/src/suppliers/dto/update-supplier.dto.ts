import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsEmail,
    MaxLength,
} from 'class-validator'

export class UpdateSupplierDto{
    @IsOptional()
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    name:string;

    @IsOptional()
    @IsEmail()
    @MaxLength(150)
    email?:string;

    @IsOptional()
    @IsString()
    @MaxLength(20)
    phone?:string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?:string;
}