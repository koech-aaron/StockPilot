import { Controller, Get } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
    constructor(private readonly reportsService:ReportsService){}

    @Get('dashboard')
    @Roles('ADMIN','MANAGER')
    getDashboardStats(){
     return this.reportsService.getDashboardStats();
    }

    @Get('low-stock')
    @Roles('ADMIN','MANAGER')
    getLowStockReport(){
        return this.reportsService.getLowStockReport();
    }

    @Get('recent-purchases')
    @Roles('ADMIN','MANAGER')
    getRecentPurchase(){
        return this.reportsService.getRecentPurchases();
    }

    @Get('recent-stock-movements')
    @Roles('ADMIN','MANAGER')
    getRecentStockMovements(){
        return this.reportsService.getRecentStockMovements();
    }
}
