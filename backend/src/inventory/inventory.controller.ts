import { Controller, Get, Post, Param, Body, Query, Req } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('inventory')
@UseGuards(JwtAuthGuard,RolesGuard)
export class InventoryController {
    constructor(private readonly inventoryService:InventoryService,){}

    @Get('low-stock')
    @Roles('ADMIN','MANAGER','STAFF')
    getLowStockProducts(){
        return this.inventoryService.getLowStockProducts();
    }

    @Get(':productId/history')
    @Roles('ADMIN','MANAGER','STAFF')
    getStockHistory(
        @Param('productId')productId:string,
        @Query('page') page?:string,
        @Query('limit') limit?:string,
    ){
        return this.inventoryService.getStockHistory(productId,page,limit);
    }

    @Post(':productId/stock-in')
    @Roles('ADMIN','MANAGER')
    stockIn(
        @Param('productId') productId:string,
        @Body()dto:StockInDto,
        @Req() req:{user:{userId:string}}
    ){
        return this.inventoryService.stockIn(productId,dto, req.user.userId);
    }

    @Post(':productId/stock-out')
    @Roles('ADMIN','MANAGER','STAFF')
    stockOut(
        @Param('productId') productId:string,
        @Body()dto:StockOutDto,
        @Req() req:{user:{userId:string}}
    ){
        return this.inventoryService.stockOut(productId, dto, req.user.userId,);
    }
}
