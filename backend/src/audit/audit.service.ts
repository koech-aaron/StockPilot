import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { getPagination, createPaginatedResponse } from '../common/pagination/pagination.util';

@Injectable()
export class AuditService {
    constructor(private prisma:PrismaService){}

    async createLog(data:{
        userId?:string;
        action:string;
        entity:string;
        entityId?:string;
        details?:Prisma.InputJsonValue;
    }) {
        return this.prisma.auditLog.create({
            data:{
                userId:data.userId,
                action:data.action,
                entity:data.entity,
                entityId:data.entityId,
                details:data.details,
            },
        });
    }

    async findAll(page='1', limit='10'){
        const pagination= getPagination(page,limit);

        const [logs,total]= await Promise.all([
            this.prisma.auditLog.findMany({
                skip:pagination.skip,
                take:pagination.limit,
                orderBy:{
                    CreatedAt:'desc',
                },
                include:{
                    user:{
                        select:{
                            id:true,
                            name:true,
                            email:true,
                            role:true,
                        },
                    },
                },
            }),
            this.prisma.auditLog.count(),
        ]);
        return createPaginatedResponse(
            logs,
            total,
            pagination.page,
            pagination.limit,
        );
    }
}
