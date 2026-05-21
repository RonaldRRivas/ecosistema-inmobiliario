"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const clients_module_1 = require("./clients/clients.module");
const properties_module_1 = require("./properties/properties.module");
const appointments_module_1 = require("./appointments/appointments.module");
const prospects_module_1 = require("./prospects/prospects.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const interactions_module_1 = require("./interactions/interactions.module");
const email_module_1 = require("./email/email.module");
const whatsapp_module_1 = require("./whatsapp/whatsapp.module");
const tasks_module_1 = require("./tasks/tasks.module");
const property_interest_module_1 = require("./property-interest/property-interest.module");
const message_template_module_1 = require("./message-template/message-template.module");
const google_calendar_module_1 = require("./google-calendar/google-calendar.module");
const app_controller_1 = require("./app.controller");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                cache: true,
            }),
            throttler_1.ThrottlerModule.forRoot([
                {
                    name: 'short',
                    ttl: 1000,
                    limit: 10,
                },
                {
                    name: 'medium',
                    ttl: 60000,
                    limit: 100,
                },
                {
                    name: 'long',
                    ttl: 900000,
                    limit: 500,
                },
            ]),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            clients_module_1.ClientsModule,
            properties_module_1.PropertiesModule,
            appointments_module_1.AppointmentsModule,
            prospects_module_1.ProspectsModule,
            dashboard_module_1.DashboardModule,
            interactions_module_1.InteractionsModule,
            email_module_1.EmailModule,
            whatsapp_module_1.WhatsappModule,
            tasks_module_1.TasksModule,
            property_interest_module_1.PropertyInterestModule,
            message_template_module_1.MessageTemplateModule,
            google_calendar_module_1.GoogleCalendarModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [
            {
                provide: core_1.APP_GUARD,
                useClass: throttler_1.ThrottlerGuard,
            },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map