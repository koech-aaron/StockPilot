import { Controller, Get, Post, Body, Param,  Query, Req} from '@nestjs/common';
import { PurchasesService } from './purchases.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('purchases')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchasesController {
    constructor(private readonly purchasesService:PurchasesService,){}

    @Get()
    @Roles('ADMIN','MANAGER')
    findAll(
        @Query('page') page='1',
        @Query('limit') limit='10',
        @Query('supplierId') supplierId?:string,
        @Query('startDate') startDate?:string,
        @Query('endDate') endDate?:string,
        @Query('productId') productId?:string,
    ){
        return this.purchasesService.findAll(
            page,
            limit,
            supplierId,
            startDate,
            endDate,
            productId,
        );
    }

    @Get(':id')
    @Roles('ADMIN','MANAGER')
    findOne(@Param('id') id:string){
        return this.purchasesService.findOne(id);
    }

    @Post()
    @Roles('ADMIN','MANAGER')
    create(@Body()dto:CreatePurchaseDto,
           @Req() req:{user:{userId:string}}
        ){
        return this.purchasesService.create(dto,req.user.userId);
    }
}
