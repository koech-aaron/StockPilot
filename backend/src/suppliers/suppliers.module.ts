import { Module } from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import { SuppliersController } from './suppliers.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports:[PrismaModule, AuditModule],
  providers: [SuppliersService],
  controllers: [SuppliersController]
})
export class SuppliersModule {}
