"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const whatsapp_service_1 = require("./whatsapp.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const whatsapp_dto_1 = require("./dto/whatsapp.dto");
let WhatsappController = class WhatsappController {
    whatsappService;
    configService;
    constructor(whatsappService, configService) {
        this.whatsappService = whatsappService;
        this.configService = configService;
    }
    async sendMessage(dto) {
        const messageSid = await this.whatsappService.sendMessage(dto.toNumber, dto.message);
        return {
            success: true,
            message: 'Mensaje WhatsApp enviado',
            data: { messageSid },
            error: null,
        };
    }
    async sendAppointmentReminder(dto) {
        const messageSid = await this.whatsappService.sendAppointmentReminder(dto.clientPhone, dto.clientName, new Date(dto.appointmentDate), dto.propertyTitle);
        return {
            success: true,
            message: 'Recordatorio de cita enviado',
            data: { messageSid },
            error: null,
        };
    }
    async sendPropertyAlert(data) {
        const messageSid = await this.whatsappService.sendPropertyAlert(data.clientPhone, data.clientName, data.propertyTitle, data.propertyPrice, data.propertyType);
        return {
            success: true,
            message: 'Alerta de propiedad enviada',
            data: { messageSid },
            error: null,
        };
    }
    async receiveWebhook(body, signature) {
        const backendUrl = this.configService.get('BACKEND_URL') || process.env.BACKEND_URL || '';
        const url = `${backendUrl.replace(/\/$/, '')}/api/whatsapp/webhook`;
        const isValid = this.whatsappService.validateWebhookRequest(url, body, signature);
        if (!isValid)
            throw new common_1.BadRequestException('Invalid signature');
        const incomingMessage = await this.whatsappService.processIncomingMessage(body);
        return {
            success: true,
            message: 'Mensaje procesado',
            data: incomingMessage,
            error: null,
        };
    }
};
exports.WhatsappController = WhatsappController;
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('send'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [whatsapp_dto_1.SendWhatsappDto]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "sendMessage", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('appointment-reminder'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [whatsapp_dto_1.SendAppointmentReminderDto]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "sendAppointmentReminder", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Post)('property-alert'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "sendPropertyAlert", null);
__decorate([
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-twilio-signature')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], WhatsappController.prototype, "receiveWebhook", null);
exports.WhatsappController = WhatsappController = __decorate([
    (0, common_1.Controller)('whatsapp'),
    __metadata("design:paramtypes", [whatsapp_service_1.WhatsappService,
        config_1.ConfigService])
], WhatsappController);
//# sourceMappingURL=whatsapp.controller.js.map