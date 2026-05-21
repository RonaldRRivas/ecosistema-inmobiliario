import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { EmailService } from './email.service';
import { SendEmailDto } from './dto/send-email.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  async sendEmail(@Body() dto: SendEmailDto) {
    await this.emailService.sendEmail(dto);
    return {
      success: true,
      message: 'Email enviado exitosamente',
      data: null,
      error: null,
    };
  }

  @Post('appointment-reminder')
  async sendAppointmentReminder(
    @Body()
    data: {
      clientEmail: string;
      clientName: string;
      appointmentDate: Date;
      propertyTitle: string;
    },
  ) {
    await this.emailService.sendAppointmentReminder(
      data.clientEmail,
      data.clientName,
      data.appointmentDate,
      data.propertyTitle,
    );
    return {
      success: true,
      message: 'Recordatorio de cita enviado',
      data: null,
      error: null,
    };
  }

  @Post('prospect-notification')
  async sendProspectNotification(
    @Body()
    data: {
      clientEmail: string;
      clientName: string;
      prospectStage: string;
      notes: string;
    },
  ) {
    await this.emailService.sendProspectNotification(
      data.clientEmail,
      data.clientName,
      data.prospectStage,
      data.notes,
    );
    return {
      success: true,
      message: 'Notificación de prospecto enviada',
      data: null,
      error: null,
    };
  }

  @Post('property-alert')
  async sendPropertyAlert(
    @Body()
    data: {
      clientEmail: string;
      clientName: string;
      propertyTitle: string;
      propertyPrice: number;
      propertyType: string;
    },
  ) {
    await this.emailService.sendPropertyAlert(
      data.clientEmail,
      data.clientName,
      data.propertyTitle,
      data.propertyPrice,
      data.propertyType,
    );
    return {
      success: true,
      message: 'Alerta de propiedad enviada',
      data: null,
      error: null,
    };
  }
}
