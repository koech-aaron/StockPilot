import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { RolesGuard } from './roles.guard';

@Module({
  imports:[PrismaModule, JwtModule.registerAsync({
    inject:[ConfigService],
    useFactory:(configService:ConfigService)=>({
      secret:configService.getOrThrow<string>('JWT_SECRET'),
      signOptions:{
        expiresIn:'1d',
      },
    }),
  }),
PassportModule.register({
  defaultStrategy:'jwt',
}),],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, RolesGuard]
})
export class AuthModule {}
