import { Controller, Get, Patch, Param, Body, UseGuards, Req, ParseUUIDPipe, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserRoleDto } from './dto/update-user-role.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ResetUserpasswordDto } from './dto/reset-user-password.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class UsersController {
    constructor(private readonly usersService:UsersService){}

    @Get()
    findAll(
        @Query('page') page?:string,
        @Query('limit') limit?:string,
    ){
        return this.usersService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', new ParseUUIDPipe()) id:string){
        return this.usersService.findOne(id);
    }

    @Patch(':id/role')
    updateRole(
        @Param('id', new ParseUUIDPipe()) id:string,
        @Body() dto:UpdateUserRoleDto,
        @Req() req:any,
    ) {
        return this.usersService.updateRole(
            id,
            dto,
            req.user.userId,
        );
    }
    @Patch(':id/status')
    updateStatus(
        @Param('id', new ParseUUIDPipe()) id:string,
        @Body() dto:UpdateUserStatusDto,
        @Req() req:any,
    ) {
        return this.usersService.updateStatus(
            id,
            dto,
            req.user.userId,
        );
    }

    @Patch(':id/password')
    resetPassword(
        @Param('id', new ParseUUIDPipe()) id:string,
        @Body() dto:ResetUserpasswordDto,
        @Req() req:any,
    ){
        return this.usersService.resetPassword(
            id,
            dto,
            req.user.userId,
        );
    }
}
