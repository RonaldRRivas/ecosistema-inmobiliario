import { PrismaService } from '../prisma/prisma.service';
export declare class GoogleCalendarService {
    private prisma;
    private readonly logger;
    private readonly googleOAuthUrl;
    private readonly googleCalendarApi;
    private readonly googleAuthUrl;
    constructor(prisma: PrismaService);
    getOAuthUrl(userId: string, redirectUri: string): string;
    exchangeCodeForToken(code: string, userId: string, redirectUri: string): Promise<{
        success: boolean;
        message: string;
        data: {
            googleEmail: any;
        };
        error: null;
    }>;
    getIntegration(userId: string): Promise<{
        success: boolean;
        message: string;
        data: {
            id: string;
            googleEmail: string;
            isActive: boolean;
            lastSyncedAt: Date | null;
            createdAt: Date;
        };
        error: null;
    }>;
    private refreshAccessToken;
    private getValidAccessToken;
    createCalendarEvent(userId: string, appointmentId: string, appointmentData: any): Promise<{
        success: boolean;
        message: string;
        data: {
            googleEventId: any;
        };
        error: null;
    }>;
    updateCalendarEvent(userId: string, appointmentId: string, appointmentData: any): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    deleteCalendarEvent(userId: string, appointmentId: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    syncFromGoogleCalendar(userId: string): Promise<{
        success: boolean;
        message: string;
        data: {
            synced: number;
            total: any;
        };
        error: null;
    }>;
    disconnect(userId: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
