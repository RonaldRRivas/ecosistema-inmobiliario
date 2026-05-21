import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';
import * as qs from 'qs';

@Injectable()
export class GoogleCalendarService {
  private readonly logger = new Logger(GoogleCalendarService.name);
  private readonly googleOAuthUrl = 'https://oauth2.googleapis.com/token';
  private readonly googleCalendarApi = 'https://www.googleapis.com/calendar/v3';
  private readonly googleAuthUrl =
    'https://accounts.google.com/o/oauth2/v2/auth';

  constructor(private prisma: PrismaService) {}

  /**
   * Generate Google OAuth2 URL for user authorization
   */
  getOAuthUrl(userId: string, redirectUri: string): string {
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
      state: Buffer.from(
        JSON.stringify({ userId, timestamp: Date.now() }),
      ).toString('base64'),
    };

    const queryString = Object.entries(params)
      .map(
        ([key, value]) =>
          `${encodeURIComponent(key)}=${encodeURIComponent(value as string)}`,
      )
      .join('&');

    return `${this.googleAuthUrl}?${queryString}`;
  }

  /**
   * Exchange authorization code for access token
   */
  async exchangeCodeForToken(
    code: string,
    userId: string,
    redirectUri: string,
  ) {
    try {
      const response = await axios.post(this.googleOAuthUrl, {
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      });

      const { access_token, refresh_token, expires_in } = response.data;

      // Get user info from Google
      const userInfoResponse = await axios.get(
        'https://www.googleapis.com/oauth2/v2/userinfo',
        {
          headers: { Authorization: `Bearer ${access_token}` },
        },
      );

      const googleEmail = userInfoResponse.data.email;

      // Check if Google integration already exists for this user
      const existingIntegration =
        await this.prisma.googleCalendarIntegration.findFirst({
          where: { userId },
        });

      if (existingIntegration) {
        // Update existing integration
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
      } else {
        // Create new integration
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
    } catch (error) {
      this.logger.error(`Failed to exchange code for token: ${error.message}`);
      throw new BadRequestException('No se pudo conectar con Google Calendar');
    }
  }

  /**
   * Get Google Calendar integration for user
   */
  async getIntegration(userId: string) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId },
    });

    if (!integration) {
      throw new NotFoundException('No hay integración con Google Calendar');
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

  /**
   * Refresh Google access token
   */
  private async refreshAccessToken(integration: any): Promise<string> {
    try {
      const response = await axios.post(this.googleOAuthUrl, {
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: integration.refreshToken,
        grant_type: 'refresh_token',
      });

      const { access_token, expires_in } = response.data;

      // Update integration with new token
      await this.prisma.googleCalendarIntegration.update({
        where: { id: integration.id },
        data: {
          accessToken: access_token,
          expiresAt: new Date(Date.now() + expires_in * 1000),
        },
      });

      return access_token;
    } catch (error) {
      this.logger.error(`Failed to refresh access token: ${error.message}`);
      throw new BadRequestException(
        'No se pudo renovar el token de Google Calendar',
      );
    }
  }

  /**
   * Get valid access token (refresh if expired)
   */
  private async getValidAccessToken(integration: any): Promise<string> {
    if (new Date() > integration.expiresAt) {
      return this.refreshAccessToken(integration);
    }
    return integration.accessToken;
  }

  /**
   * Create appointment in Google Calendar
   */
  async createCalendarEvent(
    userId: string,
    appointmentId: string,
    appointmentData: any,
  ) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId, isActive: true },
    });

    if (!integration) {
      throw new NotFoundException('Google Calendar no configurado');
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
            { method: 'email', minutes: 24 * 60 }, // 1 day before
            { method: 'popup', minutes: 30 }, // 30 minutes before
          ],
        },
      };

      const response = await axios.post(
        `${this.googleCalendarApi}/calendars/primary/events`,
        event,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      const googleEventId = response.data.id;

      // Update appointment with Google Event ID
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
    } catch (error) {
      this.logger.error(`Failed to create calendar event: ${error.message}`);
      throw new BadRequestException(
        'No se pudo crear el evento en Google Calendar',
      );
    }
  }

  /**
   * Update Google Calendar event
   */
  async updateCalendarEvent(
    userId: string,
    appointmentId: string,
    appointmentData: any,
  ) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId, isActive: true },
    });

    if (!integration) {
      throw new NotFoundException('Google Calendar no configurado');
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment?.googleEventId) {
      throw new NotFoundException('Evento no sincronizado con Google Calendar');
    }

    try {
      const accessToken = await this.getValidAccessToken(integration);

      const event = {
        summary: appointmentData.title,
        description: appointmentData.description || '',
        start: { dateTime: new Date(appointmentData.startDate).toISOString() },
        end: { dateTime: new Date(appointmentData.endDate).toISOString() },
      };

      await axios.patch(
        `${this.googleCalendarApi}/calendars/primary/events/${appointment.googleEventId}`,
        event,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      return {
        success: true,
        message: 'Evento actualizado en Google Calendar',
        data: null,
        error: null,
      };
    } catch (error) {
      this.logger.error(`Failed to update calendar event: ${error.message}`);
      throw new BadRequestException(
        'No se pudo actualizar el evento en Google Calendar',
      );
    }
  }

  /**
   * Delete Google Calendar event
   */
  async deleteCalendarEvent(userId: string, appointmentId: string) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId, isActive: true },
    });

    if (!integration) {
      throw new NotFoundException('Google Calendar no configurado');
    }

    const appointment = await this.prisma.appointment.findUnique({
      where: { id: appointmentId },
    });

    if (!appointment?.googleEventId) {
      throw new NotFoundException('Evento no sincronizado con Google Calendar');
    }

    try {
      const accessToken = await this.getValidAccessToken(integration);

      await axios.delete(
        `${this.googleCalendarApi}/calendars/primary/events/${appointment.googleEventId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );

      // Clear Google Event ID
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
    } catch (error) {
      this.logger.error(`Failed to delete calendar event: ${error.message}`);
      throw new BadRequestException(
        'No se pudo eliminar el evento de Google Calendar',
      );
    }
  }

  /**
   * Sync appointments from Google Calendar
   */
  async syncFromGoogleCalendar(userId: string) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId, isActive: true },
      include: { user: true },
    });

    if (!integration) {
      throw new NotFoundException('Google Calendar no configurado');
    }

    const tenantId = integration.user.tenantId;

    try {
      const accessToken = await this.getValidAccessToken(integration);

      // Get events from past 30 days and upcoming 90 days
      const timeMin = new Date();
      timeMin.setDate(timeMin.getDate() - 30);

      const timeMax = new Date();
      timeMax.setDate(timeMax.getDate() + 90);

      const response = await axios.get(
        `${this.googleCalendarApi}/calendars/primary/events`,
        {
          params: {
            timeMin: timeMin.toISOString(),
            timeMax: timeMax.toISOString(),
            maxResults: 250,
            singleEvents: true,
            orderBy: 'startTime',
          },
          headers: { Authorization: `Bearer ${accessToken}` },
        },
      );

      const events = response.data.items || [];

      // Process events
      let synced = 0;
      for (const event of events) {
        // Skip all-day events and events without start/end times
        if (event.start.date || !event.start.dateTime || !event.end.dateTime) {
          continue;
        }

        // Check if event already exists
        const existingAppointment = await this.prisma.appointment.findFirst({
          where: { googleEventId: event.id, userId },
        });

        if (!existingAppointment) {
          // Get any client from the tenant as default (in real scenario, match from event title/description)
          const anyClient = await this.prisma.client.findFirst({
            where: { tenantId },
          });

          if (!anyClient) {
            this.logger.warn(
              `No client found in tenant ${tenantId}, skipping sync`,
            );
            continue;
          }

          // Create new appointment from Google event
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
          } catch (err) {
            this.logger.warn(
              `Failed to sync event ${event.id}: ${err.message}`,
            );
          }
        }
      }

      // Update last sync time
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
    } catch (error) {
      this.logger.error(
        `Failed to sync from Google Calendar: ${error.message}`,
      );
      throw new BadRequestException(
        'No se pudo sincronizar con Google Calendar',
      );
    }
  }

  /**
   * Disconnect Google Calendar integration
   */
  async disconnect(userId: string) {
    const integration = await this.prisma.googleCalendarIntegration.findFirst({
      where: { userId },
    });

    if (!integration) {
      throw new NotFoundException('Google Calendar no configurado');
    }

    // Revoke token
    try {
      await axios.post('https://oauth2.googleapis.com/revoke', {
        token: integration.accessToken,
      });
    } catch (error) {
      this.logger.warn(`Failed to revoke token: ${error.message}`);
    }

    // Delete integration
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
}
