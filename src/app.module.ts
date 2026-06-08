import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { AuthModule } from './auth/auth.module';
import { WalletModule } from './wallet/wallet.module';
import { TransferModule } from './transfer/transfer.module';
import { PaymentGatewayModule } from './payment-gateway/payment-gateway.module';
import { ReportingModule } from './reporting/reporting.module';
import { NotificationModule } from './notification/notification.module';

import { User } from './auth/entities/user.entity';
import { Wallet } from './wallet/entities/wallet.entity';
import { Ledger } from './transfer/entities/ledger.entity';
import { PaymentGatewayLog } from './payment-gateway/entities/payment-gateway-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST', 'localhost'),
        port: configService.get<number>('DB_PORT', 5432),
        username: configService.get<string>('DB_USER', 'postgres'),
        password: configService.get<string>('DB_PASSWORD', 'password'),
        database: configService.get<string>('DB_NAME', 'ewallet'),
        entities: [User, Wallet, Ledger, PaymentGatewayLog],
        synchronize: true, // Use only for development!
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    WalletModule,
    TransferModule,
    PaymentGatewayModule,
    ReportingModule,
    NotificationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
