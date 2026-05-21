import { ConfigService } from '@nestjs/config';
import { WhatsappService } from './whatsapp.service';
import { SendWhatsappDto, SendAppointmentReminderDto } from './dto/whatsapp.dto';
export declare class WhatsappController {
    private readonly whatsappService;
    private readonly configService;
    constructor(whatsappService: WhatsappService, configService: ConfigService);
    sendMessage(dto: SendWhatsappDto): Promise<{
        success: boolean;
        message: string;
        data: {
            messageSid: string;
        };
        error: null;
    }>;
    sendAppointmentReminder(dto: SendAppointmentReminderDto): Promise<{
        success: boolean;
        message: string;
        data: {
            messageSid: string;
        };
        error: null;
    }>;
    sendPropertyAlert(data: {
        clientPhone: string;
        clientName: string;
        propertyTitle: string;
        propertyPrice: number;
        propertyType: string;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            messageSid: string;
        };
        error: null;
    }>;
    receiveWebhook(body: any, signature: string): Promise<{
        success: boolean;
        message: string;
        data: {
            clientPhone: string;
            clientName?: string;
            messageText: string;
            timestamp: Date;
        };
        error: null;
    }>;
}
