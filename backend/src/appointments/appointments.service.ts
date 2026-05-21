import {
  Injectable,
  NotFoundException,
  Logger,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './dto/appointment.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class AppointmentsService {
  private readonly logger = new Logger(AppointmentsService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private whatsappService: WhatsappService,
  ) {}

  async create(user: UserContext, dto: CreateAppointmentDto) {
    // Validate required fields
    if (!dto.title || !dto.startDate || !dto.endDate || !dto.clientId) {
      throw new BadRequestException(
        'Faltan campos requeridos: title, startDate, endDate, clientId',
      );
    }

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    // Validate date logic
    if (startDate >= endDate) {
      throw new BadRequestException(
        'La fecha de inicio debe ser anterior a la fecha de fin',
      );
    }

    // Verify client exists and belongs to tenant (and user if ASESOR)
    const clientWhere: any = { id: dto.clientId, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      clientWhere.userId = user.id;
    }
    const client = await this.prisma.client.findFirst({
      where: clientWhere,
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Verify property belongs to tenant if provided
    if (dto.propertyId) {
      const property = await this.prisma.property.findFirst({
        where: { id: dto.propertyId, tenantId: user.tenantId },
      });

      if (!property) {
        throw new NotFoundException('Propiedad no encontrada');
      }
    }

    // Check for overlapping appointments with this client
    const overlappingAppointmentWhere: any = {
      tenantId: user.tenantId,
      clientId: dto.clientId,
      status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
      OR: [
        {
          startDate: { lt: endDate },
          endDate: { gt: startDate },
        },
      ],
    };
    if (user.role === 'ASESOR') {
      overlappingAppointmentWhere.userId = user.id;
    }

    const overlappingAppointment = await this.prisma.appointment.findFirst({
      where: overlappingAppointmentWhere,
    });

    if (overlappingAppointment) {
      throw new ConflictException(
        'El cliente tiene una cita programada en ese horario',
      );
    }

    // Check for overlapping appointments on property if provided
    if (dto.propertyId) {
      const overlappingPropertyAppointmentWhere: any = {
        tenantId: user.tenantId,
        propertyId: dto.propertyId,
        status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
        OR: [
          {
            startDate: { lt: endDate },
            endDate: { gt: startDate },
          },
        ],
      };
      if (user.role === 'ASESOR') {
        overlappingPropertyAppointmentWhere.userId = user.id;
      }

      const overlappingPropertyAppointment =
        await this.prisma.appointment.findFirst({
          where: overlappingPropertyAppointmentWhere,
        });

      if (overlappingPropertyAppointment) {
        throw new ConflictException(
          'La propiedad tiene una cita programada en ese horario',
        );
      }
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        ...dto,
        startDate,
        endDate,
        userId: user.id,
        tenantId: user.tenantId,
        status: dto.status || 'PROGRAMADA',
      },
      include: { client: true, property: true },
    });

    // Send appointment reminder by email
    if (appointment.client?.email) {
      try {
        await this.emailService.sendAppointmentReminder(
          appointment.client.email,
          `${appointment.client.firstName} ${appointment.client.lastName}`,
          appointment.startDate,
          appointment.property?.title || 'Propiedad Especificada',
        );
      } catch (error) {
        this.logger.warn(`Failed to send appointment email: ${error.message}`);
      }
    }

    // Send appointment reminder by WhatsApp
    if (appointment.client?.whatsapp) {
      try {
        await this.whatsappService.sendAppointmentReminder(
          appointment.client.whatsapp,
          appointment.client.firstName,
          appointment.startDate,
          appointment.property?.title || 'Propiedad Especificada',
        );
      } catch (error) {
        this.logger.warn(
          `Failed to send appointment WhatsApp: ${error.message}`,
        );
      }
    }

    // Record interaction
    await this.prisma.interaction.create({
      data: {
        type: 'VISITA',
        description: `Cita creada: ${appointment.title}`,
        clientId: appointment.clientId,
        userId: user.id,
        tenantId: user.tenantId,
        metadata: JSON.stringify({
          appointmentId: appointment.id,
          propertyId: appointment.propertyId,
        }),
      },
    });

    return {
      success: true,
      message: 'Cita creada exitosamente',
      data: appointment,
      error: null,
    };
  }

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    if (query?.status) {
      const validStatuses = [
        'PROGRAMADA',
        'CONFIRMADA',
        'COMPLETADA',
        'CANCELADA',
        'NO_ASISTIO',
      ];
      if (!validStatuses.includes(query.status)) {
        throw new BadRequestException(
          `Status debe ser uno de: ${validStatuses.join(', ')}`,
        );
      }
      where.status = query.status;
    }

    if (query?.type) {
      const validTypes = ['VISITA', 'REUNION', 'LLAMADA', 'FIRMA', 'OTRO'];
      if (!validTypes.includes(query.type)) {
        throw new BadRequestException(
          `Type debe ser uno de: ${validTypes.join(', ')}`,
        );
      }
      where.type = query.type;
    }

    if (query?.from) {
      where.startDate = { ...where.startDate, gte: new Date(query.from) };
    }

    if (query?.to) {
      where.endDate = { ...where.endDate, lte: new Date(query.to) };
    }

    if (query?.clientId) where.clientId = query.clientId;

    if (query?.propertyId) where.propertyId = query.propertyId;

    const appointments = await this.prisma.appointment.findMany({
      where,
      include: { client: true, property: true },
      orderBy: { startDate: 'asc' },
      skip: query?.skip ? parseInt(query.skip) : 0,
      take: query?.take ? parseInt(query.take) : 50,
    });

    return {
      success: true,
      message: 'Citas obtenidas',
      data: appointments,
      error: null,
    };
  }

  async findToday(user: UserContext) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = {
      tenantId: user.tenantId,
      startDate: { gte: today, lt: tomorrow },
      status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
    };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointments = await this.prisma.appointment.findMany({
      where,
      include: { client: true, property: true },
      orderBy: { startDate: 'asc' },
    });

    return {
      success: true,
      message: 'Citas de hoy',
      data: appointments,
      error: null,
    };
  }

  async findUpcoming(user: UserContext, daysAhead: number = 7) {
    const today = new Date();
    const future = new Date();
    future.setDate(future.getDate() + daysAhead);

    const where: any = {
      tenantId: user.tenantId,
      startDate: { gte: today, lte: future },
      status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
    };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointments = await this.prisma.appointment.findMany({
      where,
      include: { client: true, property: true },
      orderBy: { startDate: 'asc' },
    });

    return {
      success: true,
      message: `Citas próximas (${daysAhead} días)`,
      data: appointments,
      error: null,
    };
  }

  async findOne(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointment = await this.prisma.appointment.findFirst({
      where,
      include: { client: true, property: true },
    });

    if (!appointment) throw new NotFoundException('Cita no encontrada');

    return {
      success: true,
      message: 'Cita encontrada',
      data: appointment,
      error: null,
    };
  }

  async update(id: string, user: UserContext, dto: UpdateAppointmentDto) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointment = await this.prisma.appointment.findFirst({ where });
    if (!appointment) throw new NotFoundException('Cita no encontrada');

    const startDate = dto.startDate
      ? new Date(dto.startDate)
      : appointment.startDate;
    const endDate = dto.endDate ? new Date(dto.endDate) : appointment.endDate;

    // Validate date logic if updating dates
    if (dto.startDate || dto.endDate) {
      if (startDate >= endDate) {
        throw new BadRequestException(
          'La fecha de inicio debe ser anterior a la fecha de fin',
        );
      }

      // Check for overlapping appointments (excluding this one)
      const overlappingAppointmentWhere: any = {
        tenantId: user.tenantId,
        clientId: appointment.clientId,
        id: { not: id },
        status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
        OR: [
          {
            startDate: { lt: endDate },
            endDate: { gt: startDate },
          },
        ],
      };
      if (user.role === 'ASESOR') {
        overlappingAppointmentWhere.userId = user.id;
      }

      const overlappingAppointment = await this.prisma.appointment.findFirst({
        where: overlappingAppointmentWhere,
      });

      if (overlappingAppointment) {
        throw new ConflictException(
          'El cliente tiene otra cita programada en ese horario',
        );
      }
    }

    // Validate status if provided
    if (dto.status) {
      const validStatuses = [
        'PROGRAMADA',
        'CONFIRMADA',
        'COMPLETADA',
        'CANCELADA',
        'NO_ASISTIO',
      ];
      if (!validStatuses.includes(dto.status)) {
        throw new BadRequestException(
          `Status debe ser uno de: ${validStatuses.join(', ')}`,
        );
      }
    }

    const data: any = { ...dto };
    if (dto.startDate) data.startDate = startDate;
    if (dto.endDate) data.endDate = endDate;

    const updated = await this.prisma.appointment.update({
      where: { id },
      data,
      include: { client: true, property: true },
    });

    return {
      success: true,
      message: 'Cita actualizada',
      data: updated,
      error: null,
    };
  }

  async remove(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointment = await this.prisma.appointment.findFirst({ where });
    if (!appointment) throw new NotFoundException('Cita no encontrada');

    await this.prisma.appointment.delete({ where: { id } });

    return {
      success: true,
      message: 'Cita eliminada',
      data: null,
      error: null,
    };
  }

  async checkAvailability(
    user: UserContext,
    clientId: string,
    startDate: string,
    endDate: string,
    propertyId?: string,
  ) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start >= end) {
      throw new BadRequestException(
        'La fecha de inicio debe ser anterior a la fecha de fin',
      );
    }

    const conflictsWhere: any = {
      tenantId: user.tenantId,
      clientId,
      status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
      OR: [
        {
          startDate: { lt: end },
          endDate: { gt: start },
        },
      ],
    };
    if (user.role === 'ASESOR') {
      conflictsWhere.userId = user.id;
    }

    const conflicts = await this.prisma.appointment.findMany({
      where: conflictsWhere,
    });

    return {
      success: true,
      message: 'Disponibilidad verificada',
      data: { available: conflicts.length === 0, conflicts },
      error: null,
    };
  }

  async cancelAppointment(id: string, user: UserContext, reason?: string) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointment = await this.prisma.appointment.findFirst({
      where,
      include: { client: true },
    });

    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }

    if (appointment.status === 'CANCELADA') {
      throw new BadRequestException('La cita ya ha sido cancelada');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELADA' },
      include: { client: true, property: true },
    });

    // Record interaction
    await this.prisma.interaction.create({
      data: {
        type: 'NOTA',
        description: `Cita cancelada: ${appointment.title} - ${reason || 'Sin razón especificada'}`,
        clientId: appointment.clientId,
        userId: user.id,
        tenantId: user.tenantId,
      },
    });

    return {
      success: true,
      message: 'Cita cancelada',
      data: updated,
      error: null,
    };
  }

  async completeAppointment(id: string, user: UserContext, notes?: string) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const appointment = await this.prisma.appointment.findFirst({
      where,
      include: { client: true },
    });

    if (!appointment) {
      throw new NotFoundException('Cita no encontrada');
    }

    const updated = await this.prisma.appointment.update({
      where: { id },
      data: { status: 'COMPLETADA' },
      include: { client: true, property: true },
    });

    // Record interaction
    await this.prisma.interaction.create({
      data: {
        type: 'VISITA',
        description: `Cita completada: ${appointment.title} - ${notes || 'Sin notas'}`,
        clientId: appointment.clientId,
        userId: user.id,
        tenantId: user.tenantId,
      },
    });

    return {
      success: true,
      message: 'Cita marcada como completada',
      data: updated,
      error: null,
    };
  }
}
