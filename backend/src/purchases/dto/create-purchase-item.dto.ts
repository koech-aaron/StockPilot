import {
    IsUUID,
    IsInt,
    IsNumber,
    Min,
} from 'class-validator'

export class CreatePurchaseItemDto{
    @IsUUID()
    productId:string;

    @IsInt()
    @Min(1)
    quantity:number;

    @IsNumber({maxDecimalPlaces:2})
    @Min(0)
    unitCost:number;
}