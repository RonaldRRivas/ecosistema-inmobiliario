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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var WhatsappService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WhatsappService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_service_1 = require("../prisma/prisma.service");
const twilio_1 = __importDefault(require("twilio"));
const crypto = __importStar(require("crypto"));
let WhatsappService = WhatsappService_1 = class WhatsappService {
    configService;
    prisma;
    logger = new common_1.Logger(WhatsappService_1.name);
    twilioClient;
    accountSid;
    authToken;
    phoneNumber;
    constructor(configService, prisma) {
        this.configService = configService;
        this.prisma = prisma;
        this.accountSid = this.configService.get('TWILIO_ACCOUNT_SID');
        this.authToken = this.configService.get('TWILIO_AUTH_TOKEN');
        this.phoneNumber = this.configService.get('TWILIO_PHONE_NUMBER');
        if (!this.accountSid || !this.authToken || !this.phoneNumber) {
            this.logger.warn('Twilio credentials not configured. WhatsApp service disabled.');
        }
        else {
            this.twilioClient = (0, twilio_1.default)(this.accountSid, this.authToken);
        }
    }
    async sendMessage(toNumber, message) {
        if (!this.twilioClient) {
            throw new common_1.BadRequestException('Twilio not configured');
        }
        try {
            const result = await this.twilioClient.messages.create({
                body: message,
                from: `whatsapp:${this.phoneNumber}`,
                to: `whatsapp:${toNumber}`,
            });
            this.logger.log(`WhatsApp message sent to ${toNumber}. SID: ${result.sid}`);
            return result.sid;
        }
        catch (error) {
            this.logger.error(`Failed to send WhatsApp message: ${error.message}`);
            throw new common_1.InternalServerErrorException(`WhatsApp send failed: ${error.message}`);
        }
    }
    async sendTemplateMessage(toNumber, template, variables) {
        let message = template;
        Object.entries(variables).forEach(([key, value]) => {
            message = message.replace(`{{${key}}}`, value);
        });
        return this.sendMessage(toNumber, message);
    }
    async sendAppointmentReminder(clientPhone, clientName, appointmentDate, propertyTitle) {
        const formattedDate = appointmentDate.toLocaleString('es-MX', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
        const message = `
Hola ${clientName}, 🏠

Te recordamos tu cita para:
📅 *${formattedDate}*
🏘️ *${propertyTitle}*

¿Confirmas tu asistencia?
Responde con SI o NO.

InmoGestión Pro
    `.trim();
        return this.sendMessage(clientPhone, message);
    }
    async sendPropertyAlert(clientPhone, clientName, propertyTitle, propertyPrice, propertyType) {
        const message = `
Hola ${clientName}, 🏠

¡Encontramos una propiedad que te puede interesar!

💰 *${propertyTitle}*
💵 Precio: $${propertyPrice.toLocaleString('es-MX')}
🏘️ Tipo: ${propertyType}

¿Deseas agendar una visita?
Contáctanos: +52 XX XXXX XXXX

InmoGestión Pro
    `.trim();
        return this.sendMessage(clientPhone, message);
    }
    async sendProspectStageNotification(clientPhone, clientName, stage, notes) {
        const stageEmojis = {
            NUEVO: '🆕',
            CONTACTADO: '📱',
            INTERESADO: '✨',
            VISITA: '🏠',
            NEGOCIACION: '💼',
            CIERRE: '🎯',
            PERDIDO: '❌',
        };
        const message = `
Hola ${clientName},

Tu prospecto ha sido actualizado:

${stageEmojis[stage] || '📊'} *Etapa: ${stage}*
📝 ${notes}

Estamos en contacto contigo.

InmoGestión Pro
    `.trim();
        return this.sendMessage(clientPhone, message);
    }
    async processIncomingMessage(body) {
        const { From, Body, ProfileName } = body;
        const clientPhone = From.replace('whatsapp:', '');
        this.logger.log(`Incoming WhatsApp from ${clientPhone}: ${Body}`);
        let tenantId = '';
        const existingClient = await this.prisma.client.findFirst({
            where: {
                OR: [
                    { whatsapp: { contains: clientPhone } },
                    { phone: { contains: clientPhone } },
                ],
            },
            select: { tenantId: true },
        });
        if (existingClient) {
            tenantId = existingClient.tenantId;
        }
        else {
            const defaultTenant = await this.prisma.tenant.findFirst();
            if (defaultTenant) {
                tenantId = defaultTenant.id;
            }
        }
        if (!tenantId) {
            this.logger.error('No tenant found for WhatsApp webhook');
            throw new common_1.BadRequestException('No tenant configured for WhatsApp integration');
        }
        const clientId = await this.findClientByPhone(clientPhone, tenantId);
        const interaction = await this.prisma.interaction.create({
            data: {
                type: 'WHATSAPP',
                description: Body,
                metadata: JSON.stringify({
                    source: 'twilio',
                    profileName: ProfileName,
                    raw: body,
                }),
                clientId,
                userId: 'system',
                tenantId,
            },
        });
        this.logger.log(`Interaction recorded: ${interaction.id}`);
        return {
            clientPhone,
            clientName: ProfileName,
            messageText: Body,
            timestamp: new Date(),
        };
    }
    async findClientByPhone(phone, tenantId) {
        const client = await this.prisma.client.findFirst({
            where: {
                tenantId,
                OR: [{ whatsapp: { contains: phone } }, { phone: { contains: phone } }],
            },
        });
        if (!client) {
            const newClient = await this.prisma.client.create({
                data: {
                    firstName: 'Cliente',
                    lastName: 'WhatsApp',
                    phone,
                    whatsapp: phone,
                    source: 'WHATSAPP',
                    userId: 'system',
                    tenantId,
                },
            });
            return newClient.id;
        }
        return client.id;
    }
    validateWebhookRequest(url, params, signature) {
        if (!this.authToken) {
            this.logger.warn('Twilio auth token not configured. Webhook validation skipped.');
            return true;
        }
        const sortedKeys = Object.keys(params || {}).sort();
        let data = url;
        for (const key of sortedKeys) {
            const value = params[key];
            if (Array.isArray(value)) {
                for (const v of value)
                    data += key + v;
            }
            else if (value !== undefined && value !== null) {
                data += key + String(value);
            }
        }
        const expected = crypto
            .createHmac('sha1', this.authToken)
            .update(data, 'utf8')
            .digest('base64');
        try {
            return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
        }
        catch (e) {
            return expected === signature;
        }
    }
};
exports.WhatsappService = WhatsappService;
exports.WhatsappService = WhatsappService = WhatsappService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        prisma_service_1.PrismaService])
], WhatsappService);
//# sourceMappingURL=whatsapp.service.js.map