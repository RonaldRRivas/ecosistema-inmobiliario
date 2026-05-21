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
exports.InteractionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let InteractionsService = class InteractionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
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
    async findByClient(clientId, user) {
        const where = { clientId, tenantId: user.tenantId };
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
    async findRecent(user, limit = 20) {
        const where = { tenantId: user.tenantId };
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
};
exports.InteractionsService = InteractionsService;
exports.InteractionsService = InteractionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InteractionsService);
//# sourceMappingURL=interactions.service.js.map