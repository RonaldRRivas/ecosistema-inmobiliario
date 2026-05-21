import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
export declare class WhatsappService {
    private configService;
    private prisma;
    private readonly logger;
    private twilioClient;
    private readonly accountSid;
    private readonly authToken;
    private readonly phoneNumber;
    constructor(configService: ConfigService, prisma: PrismaService);
    sendMessage(toNumber: string, message: string): Promise<string>;
    sendTemplateMessage(toNumber: string, template: string, variables: Record<string, string>): Promise<string>;
    sendAppointmentReminder(clientPhone: string, clientName: string, appointmentDate: Date, propertyTitle: string): Promise<string>;
    sendPropertyAlert(clientPhone: string, clientName: string, propertyTitle: string, propertyPrice: number, propertyType: string): Promise<string>;
    sendProspectStageNotification(clientPhone: string, clientName: string, stage: string, notes: string): Promise<string>;
    processIncomingMessage(body: any): Promise<{
        clientPhone: string;
        clientName?: string;
        messageText: string;
        timestamp: Date;
    }>;
    private findClientByPhone;
    validateWebhookRequest(url: string, params: Record<string, any>, signature: string): boolean;
}
