"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var GoogleCalendarService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCalendarService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const axios_1 = __importDefault(require("axios"));
let GoogleCalendarService = GoogleCalendarService_1 = class GoogleCalendarService {
    prisma;
    logger = new common_1.Logger(GoogleCalendarService_1.name);
    googleOAuthUrl = 'https://oauth2.googleapis.com/token';
    googleCalendarApi = 'https://www.googleapis.com/calendar/v3';
    googleAuthUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    constructor(prisma) {
        this.prisma = prisma;
    }
    getOAuthUrl(userId, redirectUri) {
        const clientId = process.env.GOOGLE_CLIENT_ID;
        const scope = [
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/userinfo.email',
            'https://www.googleapis.com/auth/userinfo.profile',
        ].join(' ');
        const params = {
            client_id: clientId,
            redirect_uri: redirectUri,
            response_type: 'code',
            scope,
            access_type: 'offline',
            prompt: 'consent',
            state: Buffer.from(JSON.stringify({ userId, timestamp: Date.now() })).toString('base64'),
        };
        const queryString = Object.entries(params)
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&');
        return `${this.googleAuthUrl}?${queryString}`;
    }
    async exchangeCodeForToken(code, userId, redirectUri) {
        try {
            const response = await axios_1.default.post(this.googleOAuthUrl, {
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                code,
                grant_type: 'authorization_code',
                redirect_uri: redirectUri,
            });
            const { access_token, refresh_token, expires_in } = response.data;
            const userInfoResponse = await axios_1.default.get('https://www.googleapis.com/oauth2/v2/userinfo', {
                headers: { Authorization: `Bearer ${access_token}` },
            });
            const googleEmail = userInfoResponse.data.email;
            const existingIntegration = await this.prisma.googleCalendarIntegration.findFirst({
                where: { userId },
            });
            if (existingIntegration) {
                await this.prisma.googleCalendarIntegration.update({
                    where: { id: existingIntegration.id },
                    data: {
                        accessToken: access_token,
                        refreshToken: refresh_token || existingIntegration.refreshToken,
                        expiresAt: new Date(Date.now() + expires_in * 1000),
                        googleEmail,
                        isActive: true,
                        lastSyncedAt: new Date(),
                    },
                });
            }
            else {
                await this.prisma.googleCalendarIntegration.create({
                    data: {
                        userId,
                        accessToken: access_token,
                        refreshToken: refresh_token,
                        expiresAt: new Date(Date.now() + expires_in * 1000),
                        googleEmail,
                        isActive: true,
                        lastSyncedAt: new Date(),
                    },
                });
            }
            return {
                success: true,
                message: 'Google Calendar conectado exitosamente',
                data: { googleEmail },
                error: null,
            };
        }
        catch (error) {
            this.logger.error(`Failed to exchange code for token: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo conectar con Google Calendar');
        }
    }
    async getIntegration(userId) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId },
        });
        if (!integration) {
            throw new common_1.NotFoundException('No hay integración con Google Calendar');
        }
        return {
            success: true,
            message: 'Integración obtenida',
            data: {
                id: integration.id,
                googleEmail: integration.googleEmail,
                isActive: integration.isActive,
                lastSyncedAt: integration.lastSyncedAt,
                createdAt: integration.createdAt,
            },
            error: null,
        };
    }
    async refreshAccessToken(integration) {
        try {
            const response = await axios_1.default.post(this.googleOAuthUrl, {
                client_id: process.env.GOOGLE_CLIENT_ID,
                client_secret: process.env.GOOGLE_CLIENT_SECRET,
                refresh_token: integration.refreshToken,
                grant_type: 'refresh_token',
            });
            const { access_token, expires_in } = response.data;
            await this.prisma.googleCalendarIntegration.update({
                where: { id: integration.id },
                data: {
                    accessToken: access_token,
                    expiresAt: new Date(Date.now() + expires_in * 1000),
                },
            });
            return access_token;
        }
        catch (error) {
            this.logger.error(`Failed to refresh access token: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo renovar el token de Google Calendar');
        }
    }
    async getValidAccessToken(integration) {
        if (new Date() > integration.expiresAt) {
            return this.refreshAccessToken(integration);
        }
        return integration.accessToken;
    }
    async createCalendarEvent(userId, appointmentId, appointmentData) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId, isActive: true },
        });
        if (!integration) {
            throw new common_1.NotFoundException('Google Calendar no configurado');
        }
        try {
            const accessToken = await this.getValidAccessToken(integration);
            const event = {
                summary: appointmentData.title,
                description: appointmentData.description || '',
                start: { dateTime: new Date(appointmentData.startDate).toISOString() },
                end: { dateTime: new Date(appointmentData.endDate).toISOString() },
                attendees: appointmentData.clientEmail
                    ? [{ email: appointmentData.clientEmail }]
                    : [],
                reminders: {
                    useDefault: false,
                    overrides: [
                        { method: 'email', minutes: 24 * 60 },
                        { method: 'popup', minutes: 30 },
                    ],
                },
            };
            const response = await axios_1.default.post(`${this.googleCalendarApi}/calendars/primary/events`, event, { headers: { Authorization: `Bearer ${accessToken}` } });
            const googleEventId = response.data.id;
            await this.prisma.appointment.update({
                where: { id: appointmentId },
                data: { googleEventId },
            });
            return {
                success: true,
                message: 'Evento creado en Google Calendar',
                data: { googleEventId },
                error: null,
            };
        }
        catch (error) {
            this.logger.error(`Failed to create calendar event: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo crear el evento en Google Calendar');
        }
    }
    async updateCalendarEvent(userId, appointmentId, appointmentData) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId, isActive: true },
        });
        if (!integration) {
            throw new common_1.NotFoundException('Google Calendar no configurado');
        }
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
        });
        if (!appointment?.googleEventId) {
            throw new common_1.NotFoundException('Evento no sincronizado con Google Calendar');
        }
        try {
            const accessToken = await this.getValidAccessToken(integration);
            const event = {
                summary: appointmentData.title,
                description: appointmentData.description || '',
                start: { dateTime: new Date(appointmentData.startDate).toISOString() },
                end: { dateTime: new Date(appointmentData.endDate).toISOString() },
            };
            await axios_1.default.patch(`${this.googleCalendarApi}/calendars/primary/events/${appointment.googleEventId}`, event, { headers: { Authorization: `Bearer ${accessToken}` } });
            return {
                success: true,
                message: 'Evento actualizado en Google Calendar',
                data: null,
                error: null,
            };
        }
        catch (error) {
            this.logger.error(`Failed to update calendar event: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo actualizar el evento en Google Calendar');
        }
    }
    async deleteCalendarEvent(userId, appointmentId) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId, isActive: true },
        });
        if (!integration) {
            throw new common_1.NotFoundException('Google Calendar no configurado');
        }
        const appointment = await this.prisma.appointment.findUnique({
            where: { id: appointmentId },
        });
        if (!appointment?.googleEventId) {
            throw new common_1.NotFoundException('Evento no sincronizado con Google Calendar');
        }
        try {
            const accessToken = await this.getValidAccessToken(integration);
            await axios_1.default.delete(`${this.googleCalendarApi}/calendars/primary/events/${appointment.googleEventId}`, { headers: { Authorization: `Bearer ${accessToken}` } });
            await this.prisma.appointment.update({
                where: { id: appointmentId },
                data: { googleEventId: null },
            });
            return {
                success: true,
                message: 'Evento eliminado de Google Calendar',
                data: null,
                error: null,
            };
        }
        catch (error) {
            this.logger.error(`Failed to delete calendar event: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo eliminar el evento de Google Calendar');
        }
    }
    async syncFromGoogleCalendar(userId) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId, isActive: true },
            include: { user: true },
        });
        if (!integration) {
            throw new common_1.NotFoundException('Google Calendar no configurado');
        }
        const tenantId = integration.user.tenantId;
        try {
            const accessToken = await this.getValidAccessToken(integration);
            const timeMin = new Date();
            timeMin.setDate(timeMin.getDate() - 30);
            const timeMax = new Date();
            timeMax.setDate(timeMax.getDate() + 90);
            const response = await axios_1.default.get(`${this.googleCalendarApi}/calendars/primary/events`, {
                params: {
                    timeMin: timeMin.toISOString(),
                    timeMax: timeMax.toISOString(),
                    maxResults: 250,
                    singleEvents: true,
                    orderBy: 'startTime',
                },
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            const events = response.data.items || [];
            let synced = 0;
            for (const event of events) {
                if (event.start.date || !event.start.dateTime || !event.end.dateTime) {
                    continue;
                }
                const existingAppointment = await this.prisma.appointment.findFirst({
                    where: { googleEventId: event.id, userId },
                });
                if (!existingAppointment) {
                    const anyClient = await this.prisma.client.findFirst({
                        where: { tenantId },
                    });
                    if (!anyClient) {
                        this.logger.warn(`No client found in tenant ${tenantId}, skipping sync`);
                        continue;
                    }
                    try {
                        await this.prisma.appointment.create({
                            data: {
                                title: event.summary || 'Google Calendar Event',
                                description: event.description,
                                type: 'OTRO',
                                status: 'CONFIRMADA',
                                startDate: new Date(event.start.dateTime),
                                endDate: new Date(event.end.dateTime),
                                googleEventId: event.id,
                                userId,
                                clientId: anyClient.id,
                                tenantId,
                            },
                        });
                        synced++;
                    }
                    catch (err) {
                        this.logger.warn(`Failed to sync event ${event.id}: ${err.message}`);
                    }
                }
            }
            await this.prisma.googleCalendarIntegration.update({
                where: { id: integration.id },
                data: { lastSyncedAt: new Date() },
            });
            return {
                success: true,
                message: `Sincronizados ${synced} eventos de Google Calendar`,
                data: { synced, total: events.length },
                error: null,
            };
        }
        catch (error) {
            this.logger.error(`Failed to sync from Google Calendar: ${error.message}`);
            throw new common_1.BadRequestException('No se pudo sincronizar con Google Calendar');
        }
    }
    async disconnect(userId) {
        const integration = await this.prisma.googleCalendarIntegration.findFirst({
            where: { userId },
        });
        if (!integration) {
            throw new common_1.NotFoundException('Google Calendar no configurado');
        }
        try {
            await axios_1.default.post('https://oauth2.googleapis.com/revoke', {
                token: integration.accessToken,
            });
        }
        catch (error) {
            this.logger.warn(`Failed to revoke token: ${error.message}`);
        }
        await this.prisma.googleCalendarIntegration.delete({
            where: { id: integration.id },
        });
        return {
            success: true,
            message: 'Google Calendar desconectado',
            data: null,
            error: null,
        };
    }
};
exports.GoogleCalendarService = GoogleCalendarService;
exports.GoogleCalendarService = GoogleCalendarService = GoogleCalendarService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], GoogleCalendarService);
//# sourceMappingURL=google-calendar.service.js.map