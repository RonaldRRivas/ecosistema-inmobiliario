import { IsString, IsNotEmpty, Matches, IsDateString } from 'class-validator';

export class SendWhatsappDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[1-9]\d{1,14}$/, {
    message: 'toNumber debe ser un formato E.164 válido (ej: +5215551234567)',
  })
  toNumber: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}

export class SendAppointmentReminderDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[1-9]\d{1,14}$/)
  clientPhone: string;

  @IsString()
  @IsNotEmpty()
  clientName: string;

  @IsDateString()
  @IsNotEmpty()
  appointmentDate: string;

  @IsString()
  @IsNotEmpty()
  propertyTitle: string;
}
