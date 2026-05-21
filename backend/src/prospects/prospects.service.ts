import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { CreateProspectDto, UpdateProspectDto } from './dto/prospect.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class ProspectsService {
  private readonly logger = new Logger(ProspectsService.name);

  constructor(
    private prisma: PrismaService,
    private emailService: EmailService,
    private whatsappService: WhatsappService,
  ) {}

  async create(user: UserContext, dto: CreateProspectDto) {
    const prospect = await this.prisma.prospect.create({
      data: {
        ...dto,
        userId: user.id,
        tenantId: user.tenantId,
      },
      include: { client: true },
    });
    return {
      success: true,
      message: 'Prospecto creado',
      data: prospect,
      error: null,
    };
  }

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }
    if (query?.stage) where.stage = query.stage;
    if (query?.priority) where.priority = query.priority;

    const prospects = await this.prisma.prospect.findMany({
      where,
      include: { client: true },
      orderBy: [{ priority: 'asc' }, { score: 'desc' }, { createdAt: 'desc' }],
    });
    return {
      success: true,
      message: 'Prospectos obtenidos',
      data: prospects,
      error: null,
    };
  }

  async findByStage(user: UserContext) {
    const stages = [
      'NUEVO',
      'CONTACTADO',
      'INTERESADO',
      'VISITA',
      'NEGOCIACION',
      'CIERRE',
      'PERDIDO',
    ];
    const pipeline: any = {};

    const baseWhere: any = { tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      baseWhere.userId = user.id;
    }

    for (const stage of stages) {
      pipeline[stage] = await this.prisma.prospect.findMany({
        where: { ...baseWhere, stage },
        include: { client: true },
        orderBy: { score: 'desc' },
      });
    }

    return {
      success: true,
      message: 'Pipeline obtenido',
      data: pipeline,
      error: null,
    };
  }

  async update(id: string, user: UserContext, dto: UpdateProspectDto) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const prospect = await this.prisma.prospect.findFirst({ where });
    if (!prospect) throw new NotFoundException('Prospecto no encontrado');

    const updated = await this.prisma.prospect.update({
      where: { id },
      data: dto,
      include: { client: true },
    });

    // Send stage change notification if stage was updated
    if (dto.stage && dto.stage !== prospect.stage && updated.client?.email) {
      try {
        await this.emailService.sendProspectNotification(
          updated.client.email,
          `${updated.client.firstName} ${updated.client.lastName}`,
          updated.stage,
          dto.notes || 'Sin notas adicionales',
        );
      } catch (error) {
        this.logger.warn(
          `Failed to send prospect email notification: ${error.message}`,
        );
      }
    }

    // Send stage change notification by WhatsApp
    if (dto.stage && dto.stage !== prospect.stage && updated.client?.whatsapp) {
      try {
        await this.whatsappService.sendProspectStageNotification(
          updated.client.whatsapp,
          updated.client.firstName,
          updated.stage,
          dto.notes || 'Sin notas adicionales',
        );
      } catch (error) {
        this.logger.warn(
          `Failed to send prospect WhatsApp notification: ${error.message}`,
        );
      }
    }

    return {
      success: true,
      message: 'Prospecto actualizado',
      data: updated,
      error: null,
    };
  }

  async remove(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const prospect = await this.prisma.prospect.findFirst({ where });
    if (!prospect) throw new NotFoundException('Prospecto no encontrado');

    await this.prisma.prospect.delete({ where: { id } });
    return {
      success: true,
      message: 'Prospecto eliminado',
      data: null,
      error: null,
    };
  }
}
