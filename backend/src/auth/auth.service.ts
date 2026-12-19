import { Injectable, ConflictException, UnauthorizedException} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(private readonly prisma:PrismaService,
        private readonly jwtService:JwtService,
    ){}

    async register(dto:RegisterDto){
        const existingUser= await this.prisma.user.findUnique({
            where:{
                email:dto.email,
            },
        });

        if (existingUser){
            throw new ConflictException('Email already registered');
        }

        const hashedPassword=await bcrypt.hash(dto.password,10);
        const user= await this.prisma.user.create({
            data:{
                name:dto.name,
                email:dto.email,
                password:hashedPassword,
            },

            select:{
                id:true,
                name:true,
                email:true,
                role:true,
                isActive:true,
                CreatedAt:true,
            },
        });

        return{
            message:'User registered successfully',
            user,
        };
    }

    async login(dto:LoginDto){
        const user= await this.prisma.user.findUnique({
            where:{
                email:dto.email,
            }
        });

        if (!user){
            throw new UnauthorizedException('Invalid email or password');
        }

        if (!user.isActive){
            throw new UnauthorizedException('Account is deactivated');
        }

        const passwordMatches= await bcrypt.compare(
            dto.password, user.password,
        );

        if (!passwordMatches){
            throw new UnauthorizedException('Invalid email or password');
        }

        const accessToken=await this.jwtService.signAsync({
            sub:user.id,
            email:user.email,
            role:user.role,
        });

        return{
            message:'Login successful',
            accessToken,
            user:{
                id:user.id,
                name:user.name,
                email:user.email,
                role:user.role
            },
        };
    }
}
