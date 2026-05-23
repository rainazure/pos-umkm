import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { TenantsModule } from './modules/tenants/tenants.module';
import { UsersModule } from './modules/users/users.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { ProdukModule } from './modules/produk/produk.module';
import { KategoriModule } from './modules/kategori/kategori.module';
import { PelangganModule } from './modules/pelanggan/pelanggan.module';
import { SupplierModule } from './modules/supplier/supplier.module';
import { TransaksiModule } from './modules/transaksi/transaksi.module';
import { ShiftModule } from './modules/shift/shift.module';
import { InventoriModule } from './modules/inventori/inventori.module';
import { OutletModule } from './modules/outlet/outlet.module';
import { StrukModule } from './modules/struk/struk.module';
import { WhatsappModule } from './modules/whatsapp/whatsapp.module';
import { PembayaranModule } from './modules/pembayaran/pembayaran.module';
import { LaporanModule } from './modules/laporan/laporan.module';
import { AdminModule } from './modules/admin/admin.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { globalValidationPipe } from './common/pipes/validation.pipe';
import configuration from './config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    PrismaModule,
    AuthModule,
    TenantsModule,
    UsersModule,
    SubscriptionsModule,
    ProdukModule,
    KategoriModule,
    PelangganModule,
    SupplierModule,
    TransaksiModule,
    ShiftModule,
    InventoriModule,
    OutletModule,
    StrukModule,
    WhatsappModule,
    PembayaranModule,
    LaporanModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_PIPE,
      useValue: globalValidationPipe,
    },
  ],
})
export class AppModule {}
