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
exports.PropertyInterestService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PropertyInterestService = class PropertyInterestService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async addInterest(userId, clientId, dto) {
        const client = await this.prisma.client.findFirst({
            where: { id: clientId, userId },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const property = await this.prisma.property.findFirst({
            where: { id: dto.propertyId, userId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada');
        }
        const existingInterest = await this.prisma.propertyInterest.findUnique({
            where: {
                clientId_propertyId: {
                    clientId,
                    propertyId: dto.propertyId,
                },
            },
        });
        if (existingInterest) {
            throw new common_1.BadRequestException('Cliente ya tiene interés registrado en esta propiedad');
        }
        if (dto.rating && (dto.rating < 1 || dto.rating > 5)) {
            throw new common_1.BadRequestException('Rating debe estar entre 1 y 5');
        }
        const interest = await this.prisma.propertyInterest.create({
            data: {
                clientId,
                propertyId: dto.propertyId,
                notes: dto.notes,
                rating: dto.rating,
            },
            include: { client: true, property: true },
        });
        return {
            success: true,
            message: 'Interés de propiedad agregado exitosamente',
            data: interest,
            error: null,
        };
    }
    async getClientInterests(userId, clientId, query) {
        const client = await this.prisma.client.findFirst({
            where: { id: clientId, userId },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const where = { clientId };
        if (query?.minRating) {
            where.rating = { ...where.rating, gte: parseInt(query.minRating) };
        }
        if (query?.search) {
            where.property = {
                OR: [
                    { title: { contains: query.search } },
                    { address: { contains: query.search } },
                    { city: { contains: query.search } },
                ],
            };
        }
        const [interests, total] = await Promise.all([
            this.prisma.propertyInterest.findMany({
                where,
                include: { property: true, client: true },
                orderBy: { rating: 'desc' },
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.propertyInterest.count({ where }),
        ]);
        return {
            success: true,
            message: 'Intereses del cliente obtenidos',
            data: { interests, total },
            error: null,
        };
    }
    async getPropertyInterests(userId, propertyId, query) {
        const property = await this.prisma.property.findFirst({
            where: { id: propertyId, userId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada');
        }
        const where = { propertyId };
        if (query?.minRating) {
            where.rating = { ...where.rating, gte: parseInt(query.minRating) };
        }
        const [interests, total] = await Promise.all([
            this.prisma.propertyInterest.findMany({
                where,
                include: { client: true, property: true },
                orderBy: { rating: 'desc' },
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.propertyInterest.count({ where }),
        ]);
        return {
            success: true,
            message: 'Intereses de la propiedad obtenidos',
            data: { interests, total },
            error: null,
        };
    }
    async updateInterest(userId, clientId, propertyId, dto) {
        const client = await this.prisma.client.findFirst({
            where: { id: clientId, userId },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const property = await this.prisma.property.findFirst({
            where: { id: propertyId, userId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada');
        }
        const interest = await this.prisma.propertyInterest.findUnique({
            where: {
                clientId_propertyId: {
                    clientId,
                    propertyId,
                },
            },
        });
        if (!interest) {
            throw new common_1.NotFoundException('Interés de propiedad no encontrado');
        }
        if (dto.rating && (dto.rating < 1 || dto.rating > 5)) {
            throw new common_1.BadRequestException('Rating debe estar entre 1 y 5');
        }
        const updated = await this.prisma.propertyInterest.update({
            where: {
                clientId_propertyId: {
                    clientId,
                    propertyId,
                },
            },
            data: dto,
            include: { client: true, property: true },
        });
        return {
            success: true,
            message: 'Interés actualizado',
            data: updated,
            error: null,
        };
    }
    async removeInterest(userId, clientId, propertyId) {
        const client = await this.prisma.client.findFirst({
            where: { id: clientId, userId },
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        const property = await this.prisma.property.findFirst({
            where: { id: propertyId, userId },
        });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada');
        }
        const interest = await this.prisma.propertyInterest.findUnique({
            where: {
                clientId_propertyId: {
                    clientId,
                    propertyId,
                },
            },
        });
        if (!interest) {
            throw new common_1.NotFoundException('Interés de propiedad no encontrado');
        }
        await this.prisma.propertyInterest.delete({
            where: {
                clientId_propertyId: {
                    clientId,
                    propertyId,
                },
            },
        });
        return {
            success: true,
            message: 'Interés eliminado',
            data: null,
            error: null,
        };
    }
    async getTopPropertiesByInterest(userId, limit = 10) {
        const topProperties = await this.prisma.propertyInterest.groupBy({
            by: ['propertyId'],
            where: { property: { userId } },
            _count: {
                id: true,
            },
            orderBy: {
                _count: {
                    id: 'desc',
                },
            },
            take: limit,
        });
        const propertyIds = topProperties.map((p) => p.propertyId);
        const properties = await this.prisma.property.findMany({
            where: { id: { in: propertyIds }, userId },
            include: { _count: { select: { interests: true } } },
        });
        return {
            success: true,
            message: 'Propiedades más interesadas obtenidas',
            data: properties,
            error: null,
        };
    }
};
exports.PropertyInterestService = PropertyInterestService;
exports.PropertyInterestService = PropertyInterestService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PropertyInterestService);
//# sourceMappingURL=property-interest.service.js.map