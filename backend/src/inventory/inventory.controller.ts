import { Controller, Get, Post, Param, Body, } from '@nestjs/common';
import { InventoryService } from './inventory.service';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';

@Controller('inventory')
export class InventoryController {
    constructor(private readonly inventoryService:InventoryService,){}

    @Get('low-stock')
    getLowStockProducts(){
        return this.inventoryService.getLowStockProducts();
    }
    
    @Get(':productId/history') getStockHistory(
        @Param('productId')productId:string
    ){
        return this.inventoryService.getStockHistory(productId);
    }

    @Post(':productId/stock-in') stockIn(
        @Param('productId') productId:string,
        @Body()dto:StockInDto,
    ){
        return this.inventoryService.stockIn(productId,dto);
    }
    @Post(':productId/stock-out') stockOut(
        @Param('productId') productId:string,
        @Body()dto:StockOutDto,
    ){
        return this.inventoryService.stockOut(productId, dto);
    }
}
