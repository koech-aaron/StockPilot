import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Req, } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from  '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('products')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
    constructor (private readonly productsService:ProductsService){}

    @Get()
    @Roles('ADMIN','MANAGER','STAFF')
    findAll(
        @Query('page') page?:string,
        @Query('limit') limit?:string,
        @Query('search') search?:string,
        @Query('minPrice') minPrice?:string,
        @Query('maxPrice') maxPrice?: string,
    ){
        return this.productsService.findAll(
            page,
            limit,
            search,
            minPrice,
            maxPrice,
        );
    }

    @Get(':id')
    @Roles('ADMIN','MANAGER','STAFF')
    findOne(@Param('id') id:string){
        return this.productsService.findOne(id);
    }

    @Post()
    @Roles('ADMIN', 'MANAGER')
    create(@Body() createProductDto: CreateProductDto,
           @Req() req:{user:{userId:string}}){
        return this.productsService.create(createProductDto, req.user.userId);
    }

    @Patch(':id')
    @Roles('ADMIN','MANAGER')
    update(@Param('id') id:string, @Body()UpdateProductDto:UpdateProductDto,
           @Req() req:{user:{userId:string}},){
        return this.productsService.update(id,UpdateProductDto, req.user.userId);
    }

    @Delete(':id')
    @Roles('ADMIN')
    remove(@Param('id') id:string, @Req() req:{user:{userId:string}},){
        return this.productsService.remove(id,req.user.userId);
    }
}
