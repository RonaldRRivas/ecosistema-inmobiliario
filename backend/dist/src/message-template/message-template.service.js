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
exports.MessageTemplateService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let MessageTemplateService = class MessageTemplateService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
        if (user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('Solo administradores pueden crear plantillas');
        }
        const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];
        if (!validChannels.includes(dto.channel)) {
            throw new common_1.BadRequestException(`Channel debe ser uno de: ${validChannels.join(', ')}`);
        }
        const template = await this.prisma.messageTemplate.create({
            data: {
                name: dto.name,
                channel: dto.channel,
                subject: dto.subject,
                body: dto.body,
                variables: dto.variables ? JSON.stringify(dto.variables) : null,
                tenantId: user.tenantId,
            },
        });
        return {
            success: true,
            message: 'Plantilla de mensaje creada exitosamente',
            data: this.parseTemplate(template),
            error: null,
        };
    }
    async findAll(user, query) {
        const where = { tenantId: user.tenantId };
        if (query?.channel) {
            if (!['WHATSAPP', 'EMAIL', 'SMS'].includes(query.channel)) {
                throw new common_1.BadRequestException('Channel inválido');
            }
            where.channel = query.channel;
        }
        if (query?.search) {
            where.OR = [
                { name: { contains: query.search, mode: 'insensitive' } },
                { body: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        const [templates, total] = await Promise.all([
            this.prisma.messageTemplate.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.messageTemplate.count({ where }),
        ]);
        const parsedTemplates = templates.map((t) => this.parseTemplate(t));
        return {
            success: true,
            message: 'Plantillas de mensaje obtenidas',
            data: { templates: parsedTemplates, total },
            error: null,
        };
    }
    async findOne(user, id) {
        const template = await this.prisma.messageTemplate.findFirst({
            where: { id, tenantId: user.tenantId },
        });
        if (!template) {
            throw new common_1.NotFoundException('Plantilla de mensaje no encontrada');
        }
        return {
            success: true,
            message: 'Plantilla de mensaje encontrada',
            data: this.parseTemplate(template),
            error: null,
        };
    }
    async update(user, id, dto) {
        if (user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('Solo administradores pueden actualizar plantillas');
        }
        const template = await this.prisma.messageTemplate.findFirst({
            where: { id, tenantId: user.tenantId },
        });
        if (!template) {
            throw new common_1.NotFoundException('Plantilla de mensaje no encontrada');
        }
        if (dto.channel) {
            const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];
            if (!validChannels.includes(dto.channel)) {
                throw new common_1.BadRequestException(`Channel debe ser uno de: ${validChannels.join(', ')}`);
            }
        }
        const data = { ...dto };
        if (dto.variables) {
            data.variables = JSON.stringify(dto.variables);
        }
        const updated = await this.prisma.messageTemplate.update({
            where: { id },
            data,
        });
        return {
            success: true,
            message: 'Plantilla de mensaje actualizada',
            data: this.parseTemplate(updated),
            error: null,
        };
    }
    async remove(user, id) {
        if (user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('Solo administradores pueden eliminar plantillas');
        }
        const template = await this.prisma.messageTemplate.findFirst({
            where: { id, tenantId: user.tenantId },
        });
        if (!template) {
            throw new common_1.NotFoundException('Plantilla de mensaje no encontrada');
        }
        await this.prisma.messageTemplate.delete({
            where: { id },
        });
        return {
            success: true,
            message: 'Plantilla de mensaje eliminada',
            data: null,
            error: null,
        };
    }
    async interpolateTemplate(user, templateId, variables) {
        const template = await this.prisma.messageTemplate.findFirst({
            where: { id: templateId, tenantId: user.tenantId },
        });
        if (!template) {
            throw new common_1.NotFoundException('Plantilla de mensaje no encontrada');
        }
        let content = template.body;
        Object.keys(variables).forEach((key) => {
            const regex = new RegExp(`{{${key}}}`, 'g');
            content = content.replace(regex, variables[key]);
        });
        return {
            success: true,
            message: 'Plantilla interpolada',
            data: { content, template: template.name },
            error: null,
        };
    }
    async getTemplatesByChannel(user, channel) {
        const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];
        if (!validChannels.includes(channel)) {
            throw new common_1.BadRequestException(`Channel debe ser uno de: ${validChannels.join(', ')}`);
        }
        const templates = await this.prisma.messageTemplate.findMany({
            where: { channel, tenantId: user.tenantId },
            orderBy: { createdAt: 'desc' },
        });
        return {
            success: true,
            message: `Plantillas de ${channel} obtenidas`,
            data: templates.map((t) => this.parseTemplate(t)),
            error: null,
        };
    }
    parseTemplate(template) {
        return {
            ...template,
            variables: template.variables ? JSON.parse(template.variables) : [],
        };
    }
};
exports.MessageTemplateService = MessageTemplateService;
exports.MessageTemplateService = MessageTemplateService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MessageTemplateService);
//# sourceMappingURL=message-template.service.js.map