import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import twilio from 'twilio';
import * as crypto from 'crypto';

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private twilioClient: any;
  private readonly accountSid: string | undefined;
  private readonly authToken: string | undefined;
  private readonly phoneNumber: string | undefined;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.accountSid = this.configService.get('TWILIO_ACCOUNT_SID');
    this.authToken = this.configService.get('TWILIO_AUTH_TOKEN');
    this.phoneNumber = this.configService.get('TWILIO_PHONE_NUMBER');

    if (!this.accountSid || !this.authToken || !this.phoneNumber) {
      this.logger.warn(
        'Twilio credentials not configured. WhatsApp service disabled.',
      );
    } else {
      this.twilioClient = twilio(this.accountSid, this.authToken);
    }
  }

  /**
   * Enviar mensaje WhatsApp
   */
  async sendMessage(toNumber: string, message: string): Promise<string> {
    if (!this.twilioClient) {
      throw new BadRequestException('Twilio not configured');
    }

    try {
      const result = await this.twilioClient.messages.create({
        body: message,
        from: `whatsapp:${this.phoneNumber}`,
        to: `whatsapp:${toNumber}`,
      });

      this.logger.log(
        `WhatsApp message sent to ${toNumber}. SID: ${result.sid}`,
      );
      return result.sid;
    } catch (error) {
      this.logger.error(`Failed to send WhatsApp message: ${error.message}`);
      throw new InternalServerErrorException(
        `WhatsApp send failed: ${error.message}`,
      );
    }
  }

  /**
   * Enviar mensaje con template
   */
  async sendTemplateMessage(
    toNumber: string,
    template: string,
    variables: Record<string, string>,
  ): Promise<string> {
    // Reemplazar variables en template
    let message = template;
    Object.entries(variables).forEach(([key, value]) => {
      message = message.replace(`{{${key}}}`, value);
    });

    return this.sendMessage(toNumber, message);
  }

  /**
   * Enviar recordatorio de cita
   */
  async sendAppointmentReminder(
    clientPhone: string,
    clientName: string,
    appointmentDate: Date,
    propertyTitle: string,
  ): Promise<string> {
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

  /**
   * Enviar notificación de nueva propiedad
   */
  async sendPropertyAlert(
    clientPhone: string,
    clientName: string,
    propertyTitle: string,
    propertyPrice: number,
    propertyType: string,
  ): Promise<string> {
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

  /**
   * Enviar notificación de cambio de etapa
   */
  async sendProspectStageNotification(
    clientPhone: string,
    clientName: string,
    stage: string,
    notes: string,
  ): Promise<string> {
    const stageEmojis: Record<string, string> = {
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

  /**
   * Procesar webhook de Twilio (mensajes entrantes)
   */
  async processIncomingMessage(body: any): Promise<{
    clientPhone: string;
    clientName?: string;
    messageText: string;
    timestamp: Date;
  }> {
    const { From, Body, ProfileName } = body;

    // Limpiar formato de número (remover 'whatsapp:')
    const clientPhone = From.replace('whatsapp:', '');

    this.logger.log(`Incoming WhatsApp from ${clientPhone}: ${Body}`);

    // Try to find existing client and use their tenant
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
    } else {
      // If no client found, use default tenant (first one)
      const defaultTenant = await this.prisma.tenant.findFirst();
      if (defaultTenant) {
        tenantId = defaultTenant.id;
      }
    }

    if (!tenantId) {
      this.logger.error('No tenant found for WhatsApp webhook');
      throw new BadRequestException(
        'No tenant configured for WhatsApp integration',
      );
    }

    const clientId = await this.findClientByPhone(clientPhone, tenantId);

    // Guardar en BD como interacción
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
        userId: 'system', // El sistema registra el mensaje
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

  /**
   * Encontrar cliente por teléfono WhatsApp
   */
  private async findClientByPhone(
    phone: string,
    tenantId: string,
  ): Promise<string> {
    // Buscar cliente con este número en el tenant específico
    const client = await this.prisma.client.findFirst({
      where: {
        tenantId,
        OR: [{ whatsapp: { contains: phone } }, { phone: { contains: phone } }],
      },
    });

    if (!client) {
      // Si no existe, crear cliente genérico en ese tenant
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

  /**
   * Validar firma Twilio webhook
   */
  validateWebhookRequest(
    url: string,
    params: Record<string, any>,
    signature: string,
  ): boolean {
    if (!this.authToken) {
      this.logger.warn(
        'Twilio auth token not configured. Webhook validation skipped.',
      );
      return true;
    }

    // Implementación propia de validación de Twilio (HMAC-SHA1 sobre url + params ordenados)
    const sortedKeys = Object.keys(params || {}).sort();
    let data = url;
    for (const key of sortedKeys) {
      const value = params[key];
      if (Array.isArray(value)) {
        for (const v of value) data += key + v;
      } else if (value !== undefined && value !== null) {
        data += key + String(value);
      }
    }

    const expected = crypto
      .createHmac('sha1', this.authToken)
      .update(data, 'utf8')
      .digest('base64');

    try {
      return crypto.timingSafeEqual(
        Buffer.from(expected),
        Buffer.from(signature),
      );
    } catch (e) {
      return expected === signature;
    }
  }
}
