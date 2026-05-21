import {
  Injectable,
  Logger,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { SendEmailDto } from './dto/send-email.dto';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('MAIL_HOST') || 'smtp.gmail.com',
      port: parseInt(this.configService.get('MAIL_PORT') || '587', 10),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get('MAIL_USER'),
        pass: this.configService.get('MAIL_PASSWORD'),
      },
    });
  }

  async sendEmail(dto: SendEmailDto): Promise<void> {
    try {
      const mailOptions = {
        from: `${this.configService.get('MAIL_FROM_NAME')} <${this.configService.get('MAIL_FROM')}>`,
        to: dto.recipient,
        subject: dto.subject,
        html: dto.htmlContent,
      };

      await this.transporter.sendMail(mailOptions);
      this.logger.log(
        `Email sent to ${dto.recipient} with subject: ${dto.subject}`,
      );
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`, error.stack);
      throw new InternalServerErrorException(
        `Email sending failed: ${error.message}`,
      );
    }
  }

  async sendAppointmentReminder(
    clientEmail: string,
    clientName: string,
    appointmentDate: Date,
    propertyTitle: string,
  ): Promise<void> {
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

  async sendProspectNotification(
    clientEmail: string,
    clientName: string,
    prospectStage: string,
    notes: string,
  ): Promise<void> {
    const stageLabels: Record<string, string> = {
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

  async sendPropertyAlert(
    clientEmail: string,
    clientName: string,
    propertyTitle: string,
    propertyPrice: number,
    propertyType: string,
  ): Promise<void> {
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
}
