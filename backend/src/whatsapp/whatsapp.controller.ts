import {
  Controller,
  Post,
  Body,
  UseGuards,
  Headers,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsappService } from './whatsapp.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  SendWhatsappDto,
  SendAppointmentReminderDto,
} from './dto/whatsapp.dto';

@Controller('whatsapp')
export class WhatsappController {
  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Endpoint protegido: Enviar mensaje WhatsApp personalizado
   */
  @UseGuards(JwtAuthGuard)
  @Post('send')
  async sendMessage(@Body() dto: SendWhatsappDto) {
    const messageSid = await this.whatsappService.sendMessage(
      dto.toNumber,
      dto.message,
    );

    return {
      success: true,
      message: 'Mensaje WhatsApp enviado',
      data: { messageSid },
      error: null,
    };
  }

  /**
   * Endpoint protegido: Enviar recordatorio de cita
   */
  @UseGuards(JwtAuthGuard)
  @Post('appointment-reminder')
  async sendAppointmentReminder(@Body() dto: SendAppointmentReminderDto) {
    const messageSid = await this.whatsappService.sendAppointmentReminder(
      dto.clientPhone,
      dto.clientName,
      new Date(dto.appointmentDate),
      dto.propertyTitle,
    );

    return {
      success: true,
      message: 'Recordatorio de cita enviado',
      data: { messageSid },
      error: null,
    };
  }

  /**
   * Endpoint protegido: Enviar alerta de propiedad
   */
  @UseGuards(JwtAuthGuard)
  @Post('property-alert')
  async sendPropertyAlert(
    @Body()
    data: {
      clientPhone: string;
      clientName: string;
      propertyTitle: string;
      propertyPrice: number;
      propertyType: string;
    },
  ) {
    const messageSid = await this.whatsappService.sendPropertyAlert(
      data.clientPhone,
      data.clientName,
      data.propertyTitle,
      data.propertyPrice,
      data.propertyType,
    );

    return {
      success: true,
      message: 'Alerta de propiedad enviada',
      data: { messageSid },
      error: null,
    };
  }

  /**
   * Webhook PÚBLICO (sin autenticación): Recibir mensajes entrantes de Twilio
   * Configure en Twilio: https://console.twilio.com → WhatsApp Sandbox → Incoming Messages
   * URL: https://tu-dominio.com/api/whatsapp/webhook
   */
  @Post('webhook')
  async receiveWebhook(
    @Body() body: any,
    @Headers('x-twilio-signature') signature: string,
  ) {
    // Validar que proviene de Twilio
    // Note: En desarrollo, puedes desactivar validación temporalmente
    const backendUrl =
      this.configService.get('BACKEND_URL') || process.env.BACKEND_URL || '';
    const url = `${backendUrl.replace(/\/$/, '')}/api/whatsapp/webhook`;
    const isValid = this.whatsappService.validateWebhookRequest(
      url,
      body,
      signature,
    );
    if (!isValid) throw new BadRequestException('Invalid signature');

    const incomingMessage =
      await this.whatsappService.processIncomingMessage(body);

    return {
      success: true,
      message: 'Mensaje procesado',
      data: incomingMessage,
      error: null,
    };
  }
}
