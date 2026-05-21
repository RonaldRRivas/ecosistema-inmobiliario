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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendAppointmentReminderDto = exports.SendWhatsappDto = void 0;
const class_validator_1 = require("class-validator");
class SendWhatsappDto {
    toNumber;
    message;
}
exports.SendWhatsappDto = SendWhatsappDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Matches)(/^\+?[1-9]\d{1,14}$/, {
        message: 'toNumber debe ser un formato E.164 válido (ej: +5215551234567)',
    }),
    __metadata("design:type", String)
], SendWhatsappDto.prototype, "toNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendWhatsappDto.prototype, "message", void 0);
class SendAppointmentReminderDto {
    clientPhone;
    clientName;
    appointmentDate;
    propertyTitle;
}
exports.SendAppointmentReminderDto = SendAppointmentReminderDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.Matches)(/^\+?[1-9]\d{1,14}$/),
    __metadata("design:type", String)
], SendAppointmentReminderDto.prototype, "clientPhone", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendAppointmentReminderDto.prototype, "clientName", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendAppointmentReminderDto.prototype, "appointmentDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], SendAppointmentReminderDto.prototype, "propertyTitle", void 0);
//# sourceMappingURL=whatsapp.dto.js.map