import { Injectable, NotFoundException,ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import {Prisma} from '@prisma/client'
import { getPagination, createPaginatedResponse} from '../common/pagination/pagination.util';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class SuppliersService {
    constructor(
        private readonly prisma:PrismaService,
        private readonly auditService:AuditService){}

    async findAll(page='1', limit='10',search?:string){
        const pagination= getPagination(page,limit);
        const where:any={};
        if (search){
            where.OR=[
                {
                    name:{
                        contains:search,
                        mode:'insensitive',
                    },
                }, {
                    email:{
                        contains:search,
                        mode:'insensitive',
                    },
                }, {
                    phone:{
                        contains:search,
                        mode:'insensitive',
                    },
                },
            ];
        }

        const [suppliers, total]=await Promise.all([
            this.prisma.supplier.findMany({
                where,
                skip:pagination.skip,
                take:pagination.limit,
                orderBy:{
                    CreatedAt:'desc',
                },
            }),
            this.prisma.supplier.count({where}),
        ]);

        return createPaginatedResponse(
            suppliers,
            total,
            pagination.page,
            pagination.limit,
        )
    }

    async findOne(id:string){
        const supplier=await this.prisma.supplier.findUnique({
            where:{id},
        });
        if (!supplier){
            throw new NotFoundException('Supplier not found');
        }
        return supplier;
    }

    async create(dto:CreateSupplierDto, userId:string){
        try{
            const createdSupplier= await this.prisma.supplier.create({
                data:dto,
            });
            await this.auditService.createLog({
                userId,
                action:'CREATE',
                entity:'Supplier',
                entityId:createdSupplier.id,
            });
            return createdSupplier;
        } catch (error) {
            if(
                error instanceof
                Prisma.PrismaClientKnownRequestError &&
                error.code==='P2002'
            ){
                throw new ConflictException(
                    'A supplier with this email already exists',
                );
            }
            throw error;
        }
    }

    async update(id:string, dto:UpdateSupplierDto, userId:string){
        await this.findOne(id);
        try{
            const updatedSupplier= await this.prisma.supplier.update({
                where:{id},
                data:dto,
            });

            await this.auditService.createLog({
                userId,
                action:'UPDATE',
                entity:'Supplier',
                entityId:id,
            });

        } catch (error){
            if (
                error instanceof
                Prisma.PrismaClientKnownRequestError &&
                error.code==='P2002'
            ){
                throw new ConflictException('A supplier with this email already exists',);
            }
            throw error;
        }
    }

    async remove(id:string, userId:string){
        const supplier= await this.findOne(id);
        const deletedSupplier=await this.prisma.supplier.delete({
            where:{id},
        });
        await this.auditService.createLog({
            userId,
            action:'DELETE',
            entity:'Sepplier',
            entityId:id,
        });
        return deletedSupplier;
    }
}
