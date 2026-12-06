import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Controller('products')
export class ProductsController {
    constructor (private readonly productsService:ProductsService){}

    @Get()
    findAll(){
        return this.productsService.findAll();
    }

    @Get(':id')
    findOne(@Param('id') id:string){
        return this.productsService.findOne(id);
    }

    @Post()
    create(@Body() createProductDto: CreateProductDto){
        return this.productsService.create(createProductDto);
    }

    @Patch(':id')
    update(@Param('id') id:string, @Body()UpdateProductDto:UpdateProductDto,){
        return this.productsService.update(id,UpdateProductDto);
    }

    @Delete(':id')
    remove(@Param('id') id:string){
        return this.productsService.remove(id);
    }
}
