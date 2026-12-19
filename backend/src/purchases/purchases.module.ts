import { Module } from '@nestjs/common';
import { PurchasesController } from './purchases.controller';
import { PurchasesService } from './purchases.service';
import { PrismaModule } from '../prisma/prisma.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports:[PrismaModule, AuditModule],
  controllers: [PurchasesController],
  providers: [PurchasesService]
})
export class PurchasesModule {}
