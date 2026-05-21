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
var ClientsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let ClientsService = ClientsService_1 = class ClientsService {
    prisma;
    logger = new common_1.Logger(ClientsService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
        if (!dto.phone && !dto.email) {
            throw new common_1.BadRequestException('Debes proporcionar al menos un teléfono o email');
        }
        if (dto.email) {
            const existingEmail = await this.prisma.client.findFirst({
                where: { email: dto.email, tenantId: user.tenantId, isActive: true },
            });
            if (existingEmail) {
                throw new common_1.BadRequestException('Un cliente con este email ya existe en tu inmobiliaria');
            }
        }
        if (dto.phone) {
            const existingPhone = await this.prisma.client.findFirst({
                where: { phone: dto.phone, tenantId: user.tenantId, isActive: true },
            });
            if (existingPhone) {
                throw new common_1.BadRequestException('Un cliente con este teléfono ya existe en tu inmobiliaria');
            }
        }
        const client = await this.prisma.client.create({
            data: {
                ...dto,
                userId: user.id,
                tenantId: user.tenantId,
                tags: dto.tags ? JSON.stringify(dto.tags) : null,
            },
            include: {
                _count: {
                    select: { appointments: true, interactions: true, prospects: true },
                },
            },
        });
        return {
            success: true,
            message: 'Cliente creado exitosamente',
            data: this.parseClientTags(client),
            error: null,
        };
    }
    async findAll(user, query) {
        const where = { tenantId: user.tenantId, isActive: true };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        if (query?.search) {
            const searchTerm = query.search.trim();
            where.OR = [
                { firstName: { contains: searchTerm, mode: 'insensitive' } },
                { lastName: { contains: searchTerm, mode: 'insensitive' } },
                { email: { contains: searchTerm, mode: 'insensitive' } },
                { phone: { contains: searchTerm, mode: 'insensitive' } },
                { whatsapp: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        if (query?.source) {
            const validSources = [
                'DIRECTO',
                'WEB',
                'REFERIDO',
                'REDES',
                'PORTAL',
                'OTRO',
            ];
            if (!validSources.includes(query.source)) {
                throw new common_1.BadRequestException(`Source debe ser uno de: ${validSources.join(', ')}`);
            }
            where.source = query.source;
        }
        if (query?.tags) {
            const tagsArray = typeof query.tags === 'string' ? [query.tags] : query.tags;
            where.tags = {
                contains: JSON.stringify(tagsArray[0]),
            };
        }
        const [clients, total] = await Promise.all([
            this.prisma.client.findMany({
                where,
                include: {
                    _count: {
                        select: {
                            appointments: true,
                            interactions: true,
                            prospects: true,
                        },
                    },
                },
                orderBy: query?.sort === 'recent'
                    ? { createdAt: 'desc' }
                    : { firstName: 'asc' },
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.client.count({ where }),
        ]);
        const parsedClients = clients.map((c) => this.parseClientTags(c));
        return {
            success: true,
            message: 'Clientes obtenidos',
            data: { clients: parsedClients, total, page: query?.page || 1 },
            error: null,
        };
    }
    async findOne(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({
            where,
            include: {
                interactions: {
                    orderBy: { date: 'desc' },
                    take: 10,
                },
                appointments: {
                    orderBy: { startDate: 'desc' },
                    take: 5,
                    include: { property: true },
                },
                prospects: true,
                interests: {
                    include: { property: true },
                },
                _count: {
                    select: { appointments: true, interactions: true, prospects: true },
                },
            },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        return {
            success: true,
            message: 'Cliente encontrado',
            data: this.parseClientTags(client),
            error: null,
        };
    }
    async update(id, user, dto) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({ where });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        if (dto.email && dto.email !== client.email) {
            const existingEmail = await this.prisma.client.findFirst({
                where: {
                    email: dto.email,
                    tenantId: user.tenantId,
                    isActive: true,
                    NOT: { id },
                },
            });
            if (existingEmail) {
                throw new common_1.BadRequestException('Otro cliente con este email ya existe en tu inmobiliaria');
            }
        }
        if (dto.phone && dto.phone !== client.phone) {
            const existingPhone = await this.prisma.client.findFirst({
                where: {
                    phone: dto.phone,
                    tenantId: user.tenantId,
                    isActive: true,
                    NOT: { id },
                },
            });
            if (existingPhone) {
                throw new common_1.BadRequestException('Otro cliente con este teléfono ya existe en tu inmobiliaria');
            }
        }
        const data = { ...dto };
        if (dto.tags) {
            data.tags = JSON.stringify(dto.tags);
        }
        const updated = await this.prisma.client.update({
            where: { id },
            data,
            include: {
                _count: {
                    select: { appointments: true, interactions: true, prospects: true },
                },
            },
        });
        return {
            success: true,
            message: 'Cliente actualizado',
            data: this.parseClientTags(updated),
            error: null,
        };
    }
    async remove(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({ where });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        await this.prisma.client.update({
            where: { id },
            data: { isActive: false },
        });
        return {
            success: true,
            message: 'Cliente eliminado',
            data: null,
            error: null,
        };
    }
    async findByEmail(email, user) {
        const where = { email, tenantId: user.tenantId, isActive: true };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({
            where,
            include: {
                _count: {
                    select: { appointments: true, interactions: true, prospects: true },
                },
            },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        return {
            success: true,
            message: 'Cliente encontrado',
            data: this.parseClientTags(client),
            error: null,
        };
    }
    async findByPhone(phone, user) {
        const where = { phone, tenantId: user.tenantId, isActive: true };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({
            where,
            include: {
                _count: {
                    select: { appointments: true, interactions: true, prospects: true },
                },
            },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        return {
            success: true,
            message: 'Cliente encontrado',
            data: this.parseClientTags(client),
            error: null,
        };
    }
    async addTag(id, user, tag) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({ where });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const tags = client.tags ? JSON.parse(client.tags) : [];
        if (tags.includes(tag)) {
            throw new common_1.BadRequestException('El cliente ya tiene este tag');
        }
        tags.push(tag);
        const updated = await this.prisma.client.update({
            where: { id },
            data: { tags: JSON.stringify(tags) },
        });
        return {
            success: true,
            message: 'Tag agregado',
            data: this.parseClientTags(updated),
            error: null,
        };
    }
    async removeTag(id, user, tag) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({ where });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const tags = client.tags ? JSON.parse(client.tags) : [];
        if (!tags.includes(tag)) {
            throw new common_1.BadRequestException('El cliente no tiene este tag');
        }
        const updatedTags = tags.filter((t) => t !== tag);
        const updated = await this.prisma.client.update({
            where: { id },
            data: { tags: JSON.stringify(updatedTags) },
        });
        return {
            success: true,
            message: 'Tag eliminado',
            data: this.parseClientTags(updated),
            error: null,
        };
    }
    parseClientTags(client) {
        return {
            ...client,
            tags: client.tags ? JSON.parse(client.tags) : [],
        };
    }
};
exports.ClientsService = ClientsService;
exports.ClientsService = ClientsService = ClientsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClientsService);
//# sourceMappingURL=clients.service.js.map