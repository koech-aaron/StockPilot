import {
    IsString,
    IsNotEmpty,
    IsOptional,
    IsEmail,
    MaxLength,
    Matches,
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
    @Matches(/^[+0-9\s()-]+$/,{
        message:'Phone number contains invalid characters'
    })
    phone?:string;

    @IsOptional()
    @IsString()
    @MaxLength(255)
    address?:string;
}