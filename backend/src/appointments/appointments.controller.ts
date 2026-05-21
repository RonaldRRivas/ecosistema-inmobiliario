import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './dto/appointment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { UserContext } from '../auth/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  create(@CurrentUser() user: UserContext, @Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(user, dto);
  }

  @Get()
  findAll(@CurrentUser() user: UserContext, @Query() query: any) {
    return this.appointmentsService.findAll(user, query);
  }

  @Get('today')
  findToday(@CurrentUser() user: UserContext) {
    return this.appointmentsService.findToday(user);
  }

  @Get('upcoming/:days')
  findUpcoming(@CurrentUser() user: UserContext, @Param('days') days: string) {
    return this.appointmentsService.findUpcoming(user, parseInt(days) || 7);
  }

  @Post('check-availability')
  checkAvailability(
    @CurrentUser() user: UserContext,
    @Body()
    body: {
      clientId: string;
      startDate: string;
      endDate: string;
      propertyId?: string;
    },
  ) {
    return this.appointmentsService.checkAvailability(
      user,
      body.clientId,
      body.startDate,
      body.endDate,
      body.propertyId,
    );
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: UserContext) {
    return this.appointmentsService.findOne(id, user);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
    @Body() dto: UpdateAppointmentDto,
  ) {
    return this.appointmentsService.update(id, user, dto);
  }

  @Put(':id/cancel')
  cancelAppointment(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
    @Body() body: { reason?: string },
  ) {
    return this.appointmentsService.cancelAppointment(id, user, body.reason);
  }

  @Put(':id/complete')
  completeAppointment(
    @Param('id') id: string,
    @CurrentUser() user: UserContext,
    @Body() body: { notes?: string },
  ) {
    return this.appointmentsService.completeAppointment(id, user, body.notes);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: UserContext) {
    return this.appointmentsService.remove(id, user);
  }
}
