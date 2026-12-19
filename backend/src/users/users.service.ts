import { Injectable, NotFoundException, BadRequestException,} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { getPagination, createPaginatedResponse } from '../common/pagination/pagination.util';
import { AuditService } from '../audit/audit.service';
import *as bcrypt from 'bcrypt';
import { ResetUserpasswordDto } from './dto/reset-user-password.dto';

@Injectable()
export class UsersService {
    constructor(
        private readonly prisma:PrismaService,
        private readonly auditService:AuditService){}

    async findAll(page='1', limit='10'){
        const pagination= getPagination(page,limit);

        const [users, total]=await Promise.all([
            this.prisma.user.findMany({
                skip:pagination.skip,
                take:pagination.limit,
                select:{
                    id:true,
                    name:true,
                    email:true,
                    role:true,
                    isActive:true,
                    CreatedAt:true,
                    updatedAt:true,
                },
                orderBy:{
                    CreatedAt:'desc',
                },
            }),
            this.prisma.user.count(),
        ]);

        return createPaginatedResponse(
            users,
            total,
            pagination.page,
            pagination.limit,
        )
    }

    async findOne(id:string){
        const user= await this.prisma.user.findUnique({
            where:{id},
            select:{
                id:true,
                name:true,
                email:true,
                role:true,
                isActive:true,
                CreatedAt:true,
                updatedAt:true,
            }
        });
        if (!user){
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async updateRole(
        id:string,
        dto:UpdateUserRoleDto,
        actorId:string,
    ) {
        const user= await this.prisma.user.findUnique({
            where:{id},
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (id===actorId){
            throw new BadRequestException('You cannot change your own role',);
        }
        if (user.role==='ADMIN' && dto.role !== 'ADMIN'){
            const adminCount=await this.prisma.user.count({
                where:{
                    role:'ADMIN',
                    isActive:true,
                },
            });

            if (adminCount<=1){
                throw new BadRequestException('Cannot demote the last active administrator',);
            }
        }
        const updatedUser= await this.prisma.user.update({
            where:{id},
            data:{role:dto.role},
            select:{
                id:true,
                name:true,
                email:true,
                role:true,
                isActive:true,
            },
        });
        await this.auditService.createLog({
            userId:actorId,
            action:'UPDATE_ROLE',
            entity:'User',
            entityId:id,
            details:{
                previousRole:user.role,
                newRole:updatedUser.role,
            },
        });
    }

    async updateStatus(
        id:string,
        dto:UpdateUserStatusDto,
        actorId:string,
    ) {
        const user= await this.prisma.user.findUnique({
            where:{id},
        });
        if (!user){
            throw new NotFoundException('User not found');
        }
        if (id===actorId) {
            throw new BadRequestException('You cannot change your own account status',);
        }

        const updatedUser= await this.prisma.user.update({
            where:{id},
            data:{isActive:dto.isActive},
            select:{
                id:true,
                name:true,
                email:true,
                role:true,
                isActive:true,
            },
        });
        await this.auditService.createLog({
            userId:actorId,
            action:'UPDATE_STATUS',
            entity:'User',
            entityId:id,
            details:{
                previousStatus:user.isActive,
                newStatus:updatedUser.isActive,
            },
        });
        return updatedUser;
    }

    async resetPassword(id:string, dto:ResetUserpasswordDto, actorId:string,){
        return this.prisma.$transaction(async(tx)=>{
            const user= await tx.user.findUnique({
                where:{id},
            });

            if (!user){
                throw new NotFoundException('User not found');
            }

            const hashedPassword= await bcrypt.hash(
                dto.password,
                10,
            );

            const updatedUser=await tx.user.update({
                where:{id},
                data:{
                    password:hashedPassword,
                },
                select:{
                    id:true,
                    name:true,
                    email:true,
                    role:true,
                    isActive:true,
                },
            });
            await tx.auditLog.create({
                data:{
                    userId:actorId,
                    action:'RESET_PASSWORD',
                    entity:'User',
                    entityId:id,
                    details:{
                        email:user.email,
                    },
                },
            });
            return {
                message:'User password reset successfully',
                user:updatedUser,
            };
        },{
            maxWait:10000,
            timeout:15000,
        });
    }
}
