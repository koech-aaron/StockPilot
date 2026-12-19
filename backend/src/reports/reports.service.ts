import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {Prisma} from '@prisma/client'

@Injectable()
export class ReportsService {
    constructor(private readonly prisma:PrismaService){}

    async getDashboardStats(){
        const [
            totalProducts,
            totalSuppliers,
            totalPurchases,
            lowStockProducts,
            inventory,
            purchaseTotals,
        ]= await Promise.all([
            this.prisma.product.count(),
            this.prisma.supplier.count(),
            this.prisma.purchase.count(),
            this.getLowStockReport(),
            this.prisma.product.aggregate({
                _sum:{
                    quantity:true,
                },
            }),

            this.prisma.purchase.aggregate({
                _sum:{
                    totalAmount:true,
                },
            }),
        ]);
        return{
            totalProducts,
            totalSuppliers,
            totalPurchases,
            lowStockProducts:lowStockProducts.length,
            totalInventoryQuantity: inventory._sum.quantity??0,
            totalPurchaseValue:purchaseTotals._sum.totalAmount?? new Prisma.Decimal(0),
        };
    }

    async getLowStockReport(){
        const products=await this.prisma.product.findMany({
            orderBy:{
                quantity:'asc',
            },
        });
        return products.filter(
            product=>product.quantity<=product.reorderLevel,
        );
    }

    async getRecentPurchases(){
        return this.prisma.purchase.findMany({
            take:10,
            orderBy:{
                CreatedAt:'desc',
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
    }

    async getRecentStockMovements(){
        return this.prisma.stockMovement.findMany({
            take:10,
            orderBy:{
                CreatedAt:'desc',
            },
            include:{
                product:true,
            },
        });
    }
}
