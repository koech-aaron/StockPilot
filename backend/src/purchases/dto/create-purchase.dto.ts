import{
    IsUUID,
    IsArray,
    ArrayMinSize,
    ValidateNested,
} from 'class-validator'

import {Type} from 'class-transformer'
import { CreatePurchaseItemDto } from './create-purchase-item.dto'

export class CreatePurchaseDto{
    @IsUUID()
    supplierId:string;

    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({each:true})
    @Type(()=>CreatePurchaseItemDto)
    items:CreatePurchaseItemDto[];
}
