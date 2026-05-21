import {
  Controller,
  Get,
  Post,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { GoogleCalendarService } from './google-calendar.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@Controller('google-calendar')
@UseGuards(JwtAuthGuard)
export class GoogleCalendarController {
  constructor(private readonly googleCalendarService: GoogleCalendarService) {}

  @Get('auth-url')
  getAuthUrl(
    @CurrentUser() user: UserContext,
    @Query('redirectUri') redirectUri: string,
  ) {
    if (!redirectUri) {
      return {
        success: false,
        message: 'redirectUri es requerido',
        data: null,
        error: 'redirectUri_required',
      };
    }

    const authUrl = this.googleCalendarService.getOAuthUrl(
      user.id,
      redirectUri,
    );

    return {
      success: true,
      message: 'URL de autorización generada',
      data: { authUrl },
      error: null,
    };
  }

  @Post('exchange-code')
  async exchangeCode(
    @CurrentUser() user: UserContext,
    @Query('code') code: string,
    @Query('redirectUri') redirectUri: string,
  ) {
    if (!code || !redirectUri) {
      return {
        success: false,
        message: 'code y redirectUri son requeridos',
        data: null,
        error: 'missing_parameters',
      };
    }

    return this.googleCalendarService.exchangeCodeForToken(
      code,
      user.id,
      redirectUri,
    );
  }

  @Get('integration')
  async getIntegration(@CurrentUser() user: UserContext) {
    return this.googleCalendarService.getIntegration(user.id);
  }

  @Post('sync')
  async syncFromGoogle(@CurrentUser() user: UserContext) {
    return this.googleCalendarService.syncFromGoogleCalendar(user.id);
  }

  @Delete('disconnect')
  async disconnect(@CurrentUser() user: UserContext) {
    return this.googleCalendarService.disconnect(user.id);
  }
}
