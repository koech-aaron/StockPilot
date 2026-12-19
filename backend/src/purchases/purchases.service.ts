import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service'
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import {Prisma} from '@prisma/client'
import { getPagination, createPaginatedResponse } from '../common/pagination/pagination.util';
import {isUUID} from 'class-validator'
import { AuditService } from '../audit/audit.service';

@Injectable()
export class PurchasesService {
    constructor(private readonly prisma:PrismaService,
        private readonly auditService:AuditService
    ){}

     async findAll(
  page = '1',
  limit = '10',
  supplierId?: string,
  startDate?: string,
  endDate?: string,
  productId?:string,
) {
  const pagination = getPagination(page, limit);

  const where: any = {};
  if (supplierId) {
    if (!isUUID(supplierId)) {
        throw new BadRequestException('Invalid supplier ID');
    }
    where.supplierId=supplierId;
  }
  if (productId) {
    where.items={
        some:{
            productId,
        },
    };
  }

  // Validate and apply date filters
  if (startDate || endDate) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;

    if (
      (start && Number.isNaN(start.getTime())) ||
      (end && Number.isNaN(end.getTime()))
    ) {
      throw new BadRequestException('Invalid date provided');
    }

    if (start && end && start > end) {
      throw new BadRequestException(
        'Start date cannot be after end date',
      );
    }

    where.CreatedAt = {};

    if (start) {
      where.CreatedAt.gte = start;
    }

    if (end) {
      where.CreatedAt.lte = end;
    }
  }

  const [purchases, total] = await Promise.all([
    this.prisma.purchase.findMany({
      where,
      skip: pagination.skip,
      take: pagination.limit,
      orderBy: {
        CreatedAt: 'desc',
      },
      include: {
        supplier: true,
        items: {
          include: {
            product: true,
          },
        },
      },
    }),

    this.prisma.purchase.count({ where }),
  ]);

  return createPaginatedResponse(
    purchases,
    total,
    pagination.page,
    pagination.limit,
  );
}

    async findOne(id:string){
        const purchase= await this.prisma.purchase.findUnique({
            where:{id},
            include:{
                supplier:true,
                items:{
                    include:{
                        product:true,
                    },
                },
            },
        });
        if (!purchase){
            throw new NotFoundException('Purchase not found');
        }
        return purchase;
    }

    async create(dto:CreatePurchaseDto, userId:string){
        const result=await this.prisma.$transaction(async (tx)=>{

            const supplier= await tx.supplier.findUnique({
                where:{id:dto.supplierId},
            });

            if (!supplier){
                throw new NotFoundException('supplier not found');
            }

            const productIds=[...new Set(dto.items.map(item=>item.productId))];
            const products=await tx.product.findMany({
                where:{
                    id:{in:productIds},
                },
            });

            if (products.length !== productIds.length) {
                throw new NotFoundException('One or more products were not found');
            }

            let totalAmount= new Prisma.Decimal(0);

            const purchaseItems=dto.items.map(item=>{
                const unitCost=new Prisma.Decimal(String(item.unitCost));

                const subtotal=unitCost.mul(item.quantity);
                totalAmount=totalAmount.add(subtotal);

                return{
                    productId:item.productId,
                    quantity:item.quantity,
                    unitCost,
                    subtotal,
                };
            });

            const purchase= await tx.purchase.create({
                data:{
                    supplierId:dto.supplierId,
                    totalAmount,
                    items:{
                        create:purchaseItems,
                    },
                },
            });

            for (const item of dto.items) {
                await tx.product.update({
                    where:{
                        id:item.productId,
                    },
                    data:{
                        quantity:{
                            increment:item.quantity,
                        },
                    },
                });
                await tx.stockMovement.create({
                    data:{
                        productId:item.productId,
                        type:'STOCK_IN',
                        quantity:item.quantity,
                        note:`Purchase ${purchase.id}`
                    },
                });
            }
            return tx.purchase.findUniqueOrThrow({
                where:{
                    id:purchase.id,
                },
                include:{
                    supplier:true,
                    items:{
                        include:{
                            product:true,
                        },
                    },
                },
            });
        },{
            maxWait:10000,
            timeout:15000,
        });
        await this.auditService.createLog({
            userId,
            action:'CREATE',
            entity:'Purchase',
            entityId:result.id,
            details:{
                supplierId:dto.supplierId,
                totalAmount:result.totalAmount.toString(),
                itemsCount:dto.items.length,
                items:dto.items.map(item=>({
                    productId:item.productId,
                    quantity:item.quantity,
                    unitCost:item.unitCost,
                })),
            },
        });
        return result;
    }


}
