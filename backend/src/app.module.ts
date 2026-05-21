import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { PropertiesModule } from './properties/properties.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ProspectsModule } from './prospects/prospects.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { InteractionsModule } from './interactions/interactions.module';
import { EmailModule } from './email/email.module';
import { WhatsappModule } from './whatsapp/whatsapp.module';
import { TasksModule } from './tasks/tasks.module';
import { PropertyInterestModule } from './property-interest/property-interest.module';
import { MessageTemplateModule } from './message-template/message-template.module';
import { GoogleCalendarModule } from './google-calendar/google-calendar.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
    }),
    // Rate Limiting - Protection against brute force and DoS
    ThrottlerModule.forRoot([
      {
        name: 'short',
        ttl: 1000, // 1 second
        limit: 10, // 10 requests per second
      },
      {
        name: 'medium',
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
      {
        name: 'long',
        ttl: 900000, // 15 minutes
        limit: 500, // 500 requests per 15 minutes
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    ClientsModule,
    PropertiesModule,
    AppointmentsModule,
    ProspectsModule,
    DashboardModule,
    InteractionsModule,
    EmailModule,
    WhatsappModule,
    TasksModule,
    PropertyInterestModule,
    MessageTemplateModule,
    GoogleCalendarModule,
  ],
  controllers: [AppController],
  providers: [
    // Global Rate Limiting Guard
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
