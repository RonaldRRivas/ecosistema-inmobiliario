import { ConfigService } from '@nestjs/config';
import { SendEmailDto } from './dto/send-email.dto';
export declare class EmailService {
    private configService;
    private readonly logger;
    private transporter;
    constructor(configService: ConfigService);
    private initializeTransporter;
    sendEmail(dto: SendEmailDto): Promise<void>;
    sendAppointmentReminder(clientEmail: string, clientName: string, appointmentDate: Date, propertyTitle: string): Promise<void>;
    sendProspectNotification(clientEmail: string, clientName: string, prospectStage: string, notes: string): Promise<void>;
    sendPropertyAlert(clientEmail: string, clientName: string, propertyTitle: string, propertyPrice: number, propertyType: string): Promise<void>;
}
