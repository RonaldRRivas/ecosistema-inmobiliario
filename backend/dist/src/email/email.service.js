"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    transporter;
    constructor(configService) {
        this.configService = configService;
        this.initializeTransporter();
    }
    initializeTransporter() {
        this.transporter = nodemailer.createTransport({
            host: this.configService.get('MAIL_HOST') || 'smtp.gmail.com',
            port: parseInt(this.configService.get('MAIL_PORT') || '587', 10),
            secure: false,
            auth: {
                user: this.configService.get('MAIL_USER'),
                pass: this.configService.get('MAIL_PASSWORD'),
            },
        });
    }
    async sendEmail(dto) {
        try {
            const mailOptions = {
                from: `${this.configService.get('MAIL_FROM_NAME')} <${this.configService.get('MAIL_FROM')}>`,
                to: dto.recipient,
                subject: dto.subject,
                html: dto.htmlContent,
            };
            await this.transporter.sendMail(mailOptions);
            this.logger.log(`Email sent to ${dto.recipient} with subject: ${dto.subject}`);
        }
        catch (error) {
            this.logger.error(`Failed to send email: ${error.message}`, error.stack);
            throw new common_1.InternalServerErrorException(`Email sending failed: ${error.message}`);
        }
    }
    async sendAppointmentReminder(clientEmail, clientName, appointmentDate, propertyTitle) {
        const formattedDate = appointmentDate.toLocaleString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Recordatorio de Cita</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #FDE68A; margin: 0;">InmoGestión Pro</h1>
          </div>
          
          <h2 style="color: #1a1a1a; margin-top: 0;">Hola ${clientName},</h2>
          
          <p style="color: #666; line-height: 1.6;">
            Te recordamos que tienes una cita programada para:
          </p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-left: 4px solid #FDE68A; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 10px 0;"><strong>📅 Fecha y Hora:</strong> ${formattedDate}</p>
            <p style="margin: 10px 0;"><strong>🏠 Propiedad:</strong> ${propertyTitle}</p>
          </div>
          
          <p style="color: #666; line-height: 1.6;">
            Si necesitas reprogramar o tienes alguna pregunta, no dudes en contactarnos.
          </p>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #999; font-size: 12px;">
              © 2026 InmoGestión Pro. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
        await this.sendEmail({
            recipient: clientEmail,
            subject: `Recordatorio: Cita para ${propertyTitle}`,
            htmlContent,
        });
    }
    async sendProspectNotification(clientEmail, clientName, prospectStage, notes) {
        const stageLabels = {
            NUEVO: 'Nuevo Prospecto',
            CONTACTADO: 'Contactado',
            INTERESADO: 'Interesado',
            VISITA: 'Visita',
            NEGOCIACION: 'Negociación',
            CIERRE: 'Cierre Cercano',
            PERDIDO: 'Prospecto Perdido',
        };
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Actualización de Prospecto</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #FDE68A; margin: 0;">InmoGestión Pro</h1>
          </div>
          
          <h2 style="color: #1a1a1a; margin-top: 0;">Actualización de Prospecto</h2>
          
          <p style="color: #666; line-height: 1.6;">
            ${clientName}, tu prospecto ha sido actualizado en nuestro sistema.
          </p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-left: 4px solid #3B82F6; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 10px 0;"><strong>📊 Etapa:</strong> ${stageLabels[prospectStage] || prospectStage}</p>
            <p style="margin: 10px 0;"><strong>📝 Notas:</strong> ${notes}</p>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #999; font-size: 12px;">
              © 2026 InmoGestión Pro. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
        await this.sendEmail({
            recipient: clientEmail,
            subject: `Actualización: ${stageLabels[prospectStage] || prospectStage}`,
            htmlContent,
        });
    }
    async sendPropertyAlert(clientEmail, clientName, propertyTitle, propertyPrice, propertyType) {
        const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Nueva Propiedad</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #FDE68A; margin: 0;">InmoGestión Pro</h1>
          </div>
          
          <h2 style="color: #1a1a1a; margin-top: 0;">Nueva Propiedad Disponible</h2>
          
          <p style="color: #666; line-height: 1.6;">
            Hola ${clientName}, encontramos una propiedad que podría interesarte.
          </p>
          
          <div style="background-color: #f9f9f9; padding: 20px; border-left: 4px solid #FDE68A; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 10px 0;"><strong>🏠 Propiedad:</strong> ${propertyTitle}</p>
            <p style="margin: 10px 0;"><strong>💰 Precio:</strong> $${propertyPrice.toLocaleString('es-MX')}</p>
            <p style="margin: 10px 0;"><strong>🏘️ Tipo:</strong> ${propertyType}</p>
          </div>
          
          <p style="color: #666; line-height: 1.6;">
            ¿Te interesa conocer más detalles? Contáctanos para agendar una visita.
          </p>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #999; font-size: 12px;">
              © 2026 InmoGestión Pro. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
        await this.sendEmail({
            recipient: clientEmail,
            subject: `🏠 Nueva Propiedad: ${propertyTitle}`,
            htmlContent,
        });
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map