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
exports.EmailController = void 0;
const common_1 = require("@nestjs/common");
const email_service_1 = require("./email.service");
const send_email_dto_1 = require("./dto/send-email.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let EmailController = class EmailController {
    emailService;
    constructor(emailService) {
        this.emailService = emailService;
    }
    async sendEmail(dto) {
        await this.emailService.sendEmail(dto);
        return {
            success: true,
            message: 'Email enviado exitosamente',
            data: null,
            error: null,
        };
    }
    async sendAppointmentReminder(data) {
        await this.emailService.sendAppointmentReminder(data.clientEmail, data.clientName, data.appointmentDate, data.propertyTitle);
        return {
            success: true,
            message: 'Recordatorio de cita enviado',
            data: null,
            error: null,
        };
    }
    async sendProspectNotification(data) {
        await this.emailService.sendProspectNotification(data.clientEmail, data.clientName, data.prospectStage, data.notes);
        return {
            success: true,
            message: 'Notificación de prospecto enviada',
            data: null,
            error: null,
        };
    }
    async sendPropertyAlert(data) {
        await this.emailService.sendPropertyAlert(data.clientEmail, data.clientName, data.propertyTitle, data.propertyPrice, data.propertyType);
        return {
            success: true,
            message: 'Alerta de propiedad enviada',
            data: null,
            error: null,
        };
    }
};
exports.EmailController = EmailController;
__decorate([
    (0, common_1.Post)('send'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_email_dto_1.SendEmailDto]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "sendEmail", null);
__decorate([
    (0, common_1.Post)('appointment-reminder'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "sendAppointmentReminder", null);
__decorate([
    (0, common_1.Post)('prospect-notification'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "sendProspectNotification", null);
__decorate([
    (0, common_1.Post)('property-alert'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], EmailController.prototype, "sendPropertyAlert", null);
exports.EmailController = EmailController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Controller)('email'),
    __metadata("design:paramtypes", [email_service_1.EmailService])
], EmailController);
//# sourceMappingURL=email.controller.js.map