import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getStats(user: UserContext) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Build where clauses for tenant isolation
    const baseWhere: any = { tenantId: user.tenantId, isActive: true };
    const userWhere: any = { ...baseWhere, userId: user.id };

    const [
      totalClients,
      totalProperties,
      availableProperties,
      todayAppointments,
      newProspects,
      activeProspects,
      recentInteractions,
      upcomingAppointments,
      propertiesByStatus,
      prospectsByStage,
    ] = await Promise.all([
      this.prisma.client.count({ where: { ...baseWhere } }),
      this.prisma.property.count({ where: { ...baseWhere } }),
      this.prisma.property.count({
        where: { ...baseWhere, status: 'DISPONIBLE' },
      }),
      this.prisma.appointment.count({
        where: { ...userWhere, startDate: { gte: today, lt: tomorrow } },
      }),
      this.prisma.prospect.count({
        where: { ...userWhere, createdAt: { gte: thirtyDaysAgo } },
      }),
      this.prisma.prospect.count({
        where: { ...userWhere, stage: { not: 'PERDIDO' } },
      }),
      this.prisma.interaction.findMany({
        where: { ...userWhere },
        include: { client: true },
        orderBy: { date: 'desc' },
        take: 10,
      }),
      this.prisma.appointment.findMany({
        where: {
          ...userWhere,
          startDate: { gte: new Date() },
          status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
        },
        include: { client: true, property: true },
        orderBy: { startDate: 'asc' },
        take: 5,
      }),
      this.prisma.property.groupBy({
        by: ['status'],
        where: { ...baseWhere },
        _count: true,
      }),
      this.prisma.prospect.groupBy({
        by: ['stage'],
        where: { ...userWhere },
        _count: true,
      }),
    ]);

    return {
      success: true,
      message: 'Dashboard obtenido',
      data: {
        kpis: {
          totalClients,
          totalProperties,
          availableProperties,
          todayAppointments,
          newProspects,
          activeProspects,
        },
        recentActivity: recentInteractions,
        upcomingAppointments,
        charts: {
          propertiesByStatus,
          prospectsByStage,
        },
      },
      error: null,
    };
  }
}
