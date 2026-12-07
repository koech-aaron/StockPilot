import { Injectable, NotFoundException,ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupplierDto } from './dto/create-supplier.dto'; 
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import {Prisma} from '@prisma/client'

@Injectable()
export class SuppliersService {
    constructor(private readonly prisma:PrismaService){}

    async findAll(){
        return this.prisma.supplier.findMany({
            orderBy:{CreatedAt:'desc',},
        });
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

    async create(dto:CreateSupplierDto){
        try{
            return await this.prisma.supplier.create({
                data:dto,
            })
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

    async update(id:string, dto:UpdateSupplierDto){
        await this.findOne(id);
        try{
            return await this.prisma.supplier.update({
                where:{id},
                data:dto,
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

    async remove(id:string){
        await this.findOne(id);
        return this.prisma.supplier.delete({
            where:{id},
        });
    }
}
