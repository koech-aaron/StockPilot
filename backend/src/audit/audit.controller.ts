import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AuditService } from './audit.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('audit')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AuditController {
    constructor(private readonly auditService:AuditService){}

    @Get()
    async findAll(
        @Query('page') page='1',
        @Query('limit') limit='10',
    ) {
        return this.auditService.findAll(page,limit);
    }
}
