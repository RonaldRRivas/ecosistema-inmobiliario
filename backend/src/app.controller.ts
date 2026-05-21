import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('')
  getApiInfo() {
    return {
      success: true,
      message: '🏠 InmoGestión Pro API Running',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      endpoints: {
        auth: '/api/auth',
        users: '/api/users',
        clients: '/api/clients',
        properties: '/api/properties',
        appointments: '/api/appointments',
        prospects: '/api/prospects',
        dashboard: '/api/dashboard',
        interactions: '/api/interactions',
      },
      documentation: 'Check DEVELOPMENT.md for more info',
    };
  }
}
