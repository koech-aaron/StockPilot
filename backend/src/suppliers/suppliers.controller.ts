import { Controller, Get, Post, Patch, Delete, Body, Param, Query, Req} from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('suppliers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
    constructor(private readonly suppliersService:SuppliersService){}

    @Get()
    @Roles('ADMIN','MANAGER','STAFF')
    findAll(
        @Query('page') page?:string,
        @Query('limit') limit?:string,
        @Query('search') search?:string,
    ){
        return this.suppliersService.findAll();
    }

    @Get(':id')
    @Roles('ADMIN','MANAGER','STAFF')
    findOne(@Param('id') id:string){
        return this.suppliersService.findOne(id);
    }

    @Post()
    @Roles('ADMIN','MANAGER')
    create(@Body() dto:CreateSupplierDto,
           @Req() req:{user:{userId:string}}){
        return this.suppliersService.create(dto, req.user.userId);
    }

    @Patch(':id')
    @Roles('ADMIN','MANAGER')
    update(@Param('id') id:string, @Body()dto:UpdateSupplierDto,
           @Req() req:{user:{userId:string}}){
        return this.suppliersService.update(id, dto, req.user.userId);
    }

    @Delete(':id')
    @Roles('ADMIN')
    remove(@Param('id') id:string,
           @Req() req:{user:{userId:string}}){
        return this.suppliersService.remove(id, req.user.userId);
    }
}
