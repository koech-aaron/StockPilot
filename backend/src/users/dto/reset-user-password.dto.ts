import {
    IsString,
    MinLength,
    MaxLength,
} from 'class-validator';

export class ResetUserpasswordDto{
    @IsString()
    @MinLength(8)
    @MaxLength(72)
    password:string;
}