import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
    constructor(private readonly prisma:PrismaService){}

    async findAll(){
        return this.prisma.product.findMany();
    }

    async findOne(id:string){
        const product=await this.prisma.product.findUnique({
            where:{id},
        });

        if (!product) {
            throw new NotFoundException('Production not found');
        }
        return product;
    }

    async  create(createProductDto:CreateProductDto){
        return this.prisma.product.create({
            data:{
                ...createProductDto,
                price:new
                Prisma.Decimal(createProductDto.price),
            },
        });
    }

    async update(id:string, updateProductDto:UpdateProductDto){
        await this.findOne(id);
        const {price,...otherFields}=updateProductDto;
        return this.prisma.product.update({
            where:{id},
            data:{...otherFields, ...(price!==undefined &&{
                price:new Prisma.Decimal(price),
            }),},
        });
    }

    async remove(id:string){
        await this.findOne(id);
        return this.prisma.product.delete({
            where:{id},
        });
    }
}
