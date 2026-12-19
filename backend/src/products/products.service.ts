
import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { AuditService } from '../audit/audit.service';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

import {
  getPagination,
  createPaginatedResponse,
} from '../common/pagination/pagination.util';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async findAll(
    page = '1',
    limit = '10',
    search?: string,
    minPrice?: string,
    maxPrice?: string,
  ) {
    const pagination = getPagination(page, limit);

    if (
      minPrice !== undefined &&
      (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)
    ) {
      throw new BadRequestException(
        'minPrice must be a valid non-negative number',
      );
    }

    if (
      maxPrice !== undefined &&
      (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)
    ) {
      throw new BadRequestException(
        'maxPrice must be a valid non-negative number',
      );
    }

    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      Number(minPrice) > Number(maxPrice)
    ) {
      throw new BadRequestException(
        'minPrice cannot be greater than maxPrice',
      );
    }

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};

      if (minPrice !== undefined) {
        where.price.gte = Number(minPrice);
      }

      if (maxPrice !== undefined) {
        where.price.lte = Number(maxPrice);
      }
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip: pagination.skip,
        take: pagination.limit,
        orderBy: { createdAt: 'desc' },
      }),

      this.prisma.product.count({ where }),
    ]);

    return createPaginatedResponse(
      products,
      total,
      pagination.page,
      pagination.limit,
    );
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async create(createProductDto: CreateProductDto, userId: string) {
    const product = await this.prisma.product.create({
      data: {
        ...createProductDto,
        price: new Prisma.Decimal(createProductDto.price),
      },
    });

    await this.auditService.createLog({
      userId,
      action: 'CREATE',
      entity: 'Product',
      entityId: product.id,
      details: {
        name: product.name,
        sku: product.sku,
        price: product.price.toString(),
      },
    });

    return product;
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    userId: string,
  ) {
    await this.findOne(id);

    const { price, ...otherFields } = updateProductDto;

    const product = await this.prisma.product.update({
      where: { id },
      data: {
        ...otherFields,
        ...(price !== undefined && {
          price: new Prisma.Decimal(price),
        }),
      },
    });

    await this.auditService.createLog({
  userId,
  action: 'UPDATE',
  entity: 'Product',
  entityId: product.id,
  details: {
    ...updateProductDto,
  },
});
    return product;
  }

  async remove(id:string, userId:string){
    return this.prisma.$transaction(async(tx)=>{

      const product =await tx.product.findUnique({
        where:{id},
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }
      const purchaseHistory= await tx.purchaseItem.count({
        where:{productId:id},
      });

      const stockHistory=await tx.stockMovement.count({
        where:{productId:id},
      });

      if (purchaseHistory>0 || stockHistory>0){
        throw new ConflictException('Cannot delete this product because it has existing purchase or stock movement history');
      }

      const deletedProduct=await tx.product.delete({
        where:{id},
      });

      await tx.auditLog.create({
        data:{
          userId,
          action:'DELETE',
          entity:'Product',
          entityId:product.id,
          details:{
            name:product.name,
            sku:product.sku,
          },
        },
      });
      return deletedProduct;
    });
  }
}
