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
var ProspectsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProspectsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
let ProspectsService = ProspectsService_1 = class ProspectsService {
    prisma;
    emailService;
    whatsappService;
    logger = new common_1.Logger(ProspectsService_1.name);
    constructor(prisma, emailService, whatsappService) {
        this.prisma = prisma;
        this.emailService = emailService;
        this.whatsappService = whatsappService;
    }
    async create(user, dto) {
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
    async findAll(user, query) {
        const where = { tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        if (query?.stage)
            where.stage = query.stage;
        if (query?.priority)
            where.priority = query.priority;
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
    async findByStage(user) {
        const stages = [
            'NUEVO',
            'CONTACTADO',
            'INTERESADO',
            'VISITA',
            'NEGOCIACION',
            'CIERRE',
            'PERDIDO',
        ];
        const pipeline = {};
        const baseWhere = { tenantId: user.tenantId };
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
    async update(id, user, dto) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const prospect = await this.prisma.prospect.findFirst({ where });
        if (!prospect)
            throw new common_1.NotFoundException('Prospecto no encontrado');
        const updated = await this.prisma.prospect.update({
            where: { id },
            data: dto,
            include: { client: true },
        });
        if (dto.stage && dto.stage !== prospect.stage && updated.client?.email) {
            try {
                await this.emailService.sendProspectNotification(updated.client.email, `${updated.client.firstName} ${updated.client.lastName}`, updated.stage, dto.notes || 'Sin notas adicionales');
            }
            catch (error) {
                this.logger.warn(`Failed to send prospect email notification: ${error.message}`);
            }
        }
        if (dto.stage && dto.stage !== prospect.stage && updated.client?.whatsapp) {
            try {
                await this.whatsappService.sendProspectStageNotification(updated.client.whatsapp, updated.client.firstName, updated.stage, dto.notes || 'Sin notas adicionales');
            }
            catch (error) {
                this.logger.warn(`Failed to send prospect WhatsApp notification: ${error.message}`);
            }
        }
        return {
            success: true,
            message: 'Prospecto actualizado',
            data: updated,
            error: null,
        };
    }
    async remove(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const prospect = await this.prisma.prospect.findFirst({ where });
        if (!prospect)
            throw new common_1.NotFoundException('Prospecto no encontrado');
        await this.prisma.prospect.delete({ where: { id } });
        return {
            success: true,
            message: 'Prospecto eliminado',
            data: null,
            error: null,
        };
    }
};
exports.ProspectsService = ProspectsService;
exports.ProspectsService = ProspectsService = ProspectsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService,
        whatsapp_service_1.WhatsappService])
], ProspectsService);
//# sourceMappingURL=prospects.service.js.map