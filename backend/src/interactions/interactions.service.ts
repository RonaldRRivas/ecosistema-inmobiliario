import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateInteractionDto } from './dto/interaction.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class InteractionsService {
  constructor(private prisma: PrismaService) {}

  async create(user: UserContext, dto: CreateInteractionDto) {
    const interaction = await this.prisma.interaction.create({
      data: {
        ...dto,
        date: dto.date ? new Date(dto.date) : new Date(),
        userId: user.id,
        tenantId: user.tenantId,
      },
      include: { client: true },
    });
    return {
      success: true,
      message: 'Interacción registrada',
      data: interaction,
      error: null,
    };
  }

  async findByClient(clientId: string, user: UserContext) {
    const where: any = { clientId, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const interactions = await this.prisma.interaction.findMany({
      where,
      orderBy: { date: 'desc' },
    });
    return {
      success: true,
      message: 'Interacciones obtenidas',
      data: interactions,
      error: null,
    };
  }

  async findRecent(user: UserContext, limit: number = 20) {
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const interactions = await this.prisma.interaction.findMany({
      where,
      include: { client: true },
      orderBy: { date: 'desc' },
      take: Number(limit) || 20,
    });
    return {
      success: true,
      message: 'Actividad reciente',
      data: interactions,
      error: null,
    };
  }
}
