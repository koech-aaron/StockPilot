import { Injectable, NotFoundException, BadRequestException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StockInDto } from './dto/stock-in.dto';
import { StockOutDto } from './dto/stock-out.dto';
import {StockMovementType} from '@prisma/client';
import type{Product} from '@prisma/client';
import { getPagination, createPaginatedResponse } from '../common/pagination/pagination.util';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class InventoryService {
    constructor(private readonly prisma:PrismaService,
      private readonly auditService:AuditService
    ){}

    async stockIn(productId:string, dto:StockInDto, userId:string){
        const product= await this.prisma.product.findUnique({
            where:{id:productId},
        });

        if (!product){
            throw new NotFoundException('Product not found');
        }
        const result= await this.prisma.$transaction(async(tx)=>{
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
        await this.auditService.createLog({
          userId,
          action:'STOCK_IN',
          entity:'Product',
          entityId:productId,
          details:{
            quantity:dto.quantity,
            note:dto.note,
          },
        });
        return result;
    }


// Remove stock from inventory
async stockOut(productId: string, dto: StockOutDto, userId:string) {
  const product = await this.prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    throw new NotFoundException('Product not found');
  }

  const result=await this.prisma.$transaction(async (tx) => {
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
   await this.auditService.createLog({
          userId,
          action:'STOCK_OUT',
          entity:'Product',
          entityId:productId,
          details:{
            quantity:dto.quantity,
            note:dto.note,
          },
        });
        return result;
}


    async getStockHistory(productId:string, page='1',limit='10'){
        const product=await this.prisma.product.findUnique({
          where:{id:productId},

        });
        if (!product) {
          throw new NotFoundException('Product not found');
        }
        const pagination= getPagination(page,limit);
        const [movements, total]= await Promise.all([
          this.prisma.stockMovement.findMany({
            where:{productId},
            skip:pagination.skip,
            take:pagination.limit,
            orderBy:{CreatedAt:'desc'},
            include:{product:true},
          }),
          this.prisma.stockMovement.count({
            where:{productId},
          }),
        ]);
        return createPaginatedResponse(
          movements,
          total,
          pagination.page,
          pagination.limit,
        );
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
