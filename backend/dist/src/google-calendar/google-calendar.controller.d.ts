import { GoogleCalendarService } from './google-calendar.service';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class GoogleCalendarController {
    private readonly googleCalendarService;
    constructor(googleCalendarService: GoogleCalendarService);
    getAuthUrl(user: UserContext, redirectUri: string): {
        success: boolean;
        message: string;
        data: null;
        error: string;
    } | {
        success: boolean;
        message: string;
        data: {
            authUrl: string;
        };
        error: null;
    };
    exchangeCode(user: UserContext, code: string, redirectUri: string): Promise<{
        success: boolean;
        message: string;
        data: {
            googleEmail: any;
        };
        error: null;
    } | {
        success: boolean;
        message: string;
        data: null;
        error: string;
    }>;
    getIntegration(user: UserContext): Promise<{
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
    syncFromGoogle(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            synced: number;
            total: any;
        };
        error: null;
    }>;
    disconnect(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
