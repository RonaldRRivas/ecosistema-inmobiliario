import { EmailService } from './email.service';
import { SendEmailDto } from './dto/send-email.dto';
export declare class EmailController {
    private readonly emailService;
    constructor(emailService: EmailService);
    sendEmail(dto: SendEmailDto): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    sendAppointmentReminder(data: {
        clientEmail: string;
        clientName: string;
        appointmentDate: Date;
        propertyTitle: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    sendProspectNotification(data: {
        clientEmail: string;
        clientName: string;
        prospectStage: string;
        notes: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    sendPropertyAlert(data: {
        clientEmail: string;
        clientName: string;
        propertyTitle: string;
        propertyPrice: number;
        propertyType: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
