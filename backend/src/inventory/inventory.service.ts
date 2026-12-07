import { Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';
import {StockMovementType} from '@prisma/client';
import type{Product} from '@prisma/client';

@Injectable()
export class InventoryService {
    constructor(private readonly prisma:PrismaService){}

    async stockIn(productId:string, dto:StockInDto){
        const product= await this.prisma.product.findUnique({
            where:{id:productId},
        });

        if (!product){
            throw new NotFoundException('Product not found');
        }
        return this.prisma.$transaction(async(tx)=>{
            const updatedProduct= await tx.product.update({
                where:{id:productId},
                data:{quantity:{increment:dto.quantity},},
            });

            const movement= await tx.stockMovement.create({
                data:{
                    productId,
                    type:StockMovementType.STOCK_IN,
                    quantity:dto.quantity,
                    note:dto.note,
                },
            });

            return {
                message:'Stock received Successfully',
                product:updatedProduct,
                movement,
            };
        });
    }

    
// Remove stock from inventory
async stockOut(productId: string, dto: StockOutDto) {
  const product = await this.prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  return this.prisma.$transaction(async (tx) => {
    // Only deduct stock if enough quantity is available
    const result = await tx.product.updateMany({
      where: {
        id: productId,
        quantity: {
          gte: dto.quantity,
        },
      },
      data: {
        quantity: {
          decrement: dto.quantity,
        },
      },
    });

    if (result.count === 0) {
      throw new BadRequestException('Insufficient stock available');
    }

    // Retrieve the updated product
    const updatedProduct = await tx.product.findUnique({
      where: { id: productId },
    });

    // Record the stock movement
    const movement = await tx.stockMovement.create({
      data: {
        productId,
        type: StockMovementType.STOCK_OUT,
        quantity: dto.quantity,
        note: dto.note,
      },
    });

    return {
      message: 'Stock removed successfully',
      product: updatedProduct,
      movement,
    };
  });
}


    async getStockHistory(productId:string){
        const product=await this.prisma.product.findUnique({
            where:{id:productId},
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }
        return this.prisma.stockMovement.findMany({
            where:{productId},
            orderBy:{CreatedAt:'desc',},
        });
    }

    async getLowStockProducts(){
        const products:Product[]= await this.prisma.product.findMany({
            orderBy:{
                quantity:'asc',
            },
        });
        return products.filter(
            (product)=>product.quantity<=product.reorderLevel,
        );
    }
}
