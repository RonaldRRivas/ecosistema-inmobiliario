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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStats(user) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const baseWhere = { tenantId: user.tenantId, isActive: true };
        const userWhere = { ...baseWhere, userId: user.id };
        const [totalClients, totalProperties, availableProperties, todayAppointments, newProspects, activeProspects, recentInteractions, upcomingAppointments, propertiesByStatus, prospectsByStage,] = await Promise.all([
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
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map