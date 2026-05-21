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
var PropertiesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertiesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PropertiesService = PropertiesService_1 = class PropertiesService {
    prisma;
    logger = new common_1.Logger(PropertiesService_1.name);
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
        if (!dto.title ||
            !dto.address ||
            !dto.city ||
            !dto.type ||
            !dto.operation ||
            !dto.price) {
            throw new common_1.BadRequestException('Faltan campos requeridos: title, address, city, type, operation, price');
        }
        const validTypes = [
            'CASA',
            'APARTAMENTO',
            'TERRENO',
            'LOCAL',
            'OFICINA',
            'BODEGA',
        ];
        const validOperations = ['VENTA', 'ALQUILER', 'VENTA_ALQUILER'];
        if (!validTypes.includes(dto.type)) {
            throw new common_1.BadRequestException(`Type debe ser uno de: ${validTypes.join(', ')}`);
        }
        if (!validOperations.includes(dto.operation)) {
            throw new common_1.BadRequestException(`Operation debe ser uno de: ${validOperations.join(', ')}`);
        }
        if (dto.price <= 0) {
            throw new common_1.BadRequestException('El precio debe ser mayor a 0');
        }
        const property = await this.prisma.property.create({
            data: {
                ...dto,
                userId: user.id,
                tenantId: user.tenantId,
                features: dto.features ? JSON.stringify(dto.features) : null,
                images: dto.images ? JSON.stringify(dto.images) : null,
            },
            include: { _count: { select: { interests: true, appointments: true } } },
        });
        return {
            success: true,
            message: 'Propiedad creada exitosamente',
            data: this.parsePropertyData(property),
            error: null,
        };
    }
    async findAll(user, query) {
        const where = { tenantId: user.tenantId, isActive: true };
        if (query?.search) {
            const searchTerm = query.search.trim();
            where.OR = [
                { title: { contains: searchTerm, mode: 'insensitive' } },
                { description: { contains: searchTerm, mode: 'insensitive' } },
                { address: { contains: searchTerm, mode: 'insensitive' } },
                { city: { contains: searchTerm, mode: 'insensitive' } },
            ];
        }
        if (query?.type) {
            const validTypes = [
                'CASA',
                'APARTAMENTO',
                'TERRENO',
                'LOCAL',
                'OFICINA',
                'BODEGA',
            ];
            if (!validTypes.includes(query.type)) {
                throw new common_1.BadRequestException(`Type debe ser uno de: ${validTypes.join(', ')}`);
            }
            where.type = query.type;
        }
        if (query?.operation) {
            const validOperations = ['VENTA', 'ALQUILER', 'VENTA_ALQUILER'];
            if (!validOperations.includes(query.operation)) {
                throw new common_1.BadRequestException(`Operation debe ser uno de: ${validOperations.join(', ')}`);
            }
            where.operation = query.operation;
        }
        if (query?.status) {
            const validStatuses = [
                'DISPONIBLE',
                'RESERVADA',
                'VENDIDA',
                'ALQUILADA',
                'NO_DISPONIBLE',
            ];
            if (!validStatuses.includes(query.status)) {
                throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
            }
            where.status = query.status;
        }
        if (query?.minPrice || query?.maxPrice) {
            where.price = {};
            if (query?.minPrice)
                where.price.gte = parseFloat(query.minPrice);
            if (query?.maxPrice)
                where.price.lte = parseFloat(query.maxPrice);
        }
        if (query?.minArea || query?.maxArea) {
            where.area = {};
            if (query?.minArea)
                where.area.gte = parseFloat(query.minArea);
            if (query?.maxArea)
                where.area.lte = parseFloat(query.maxArea);
        }
        if (query?.minBedrooms) {
            where.bedrooms = { ...where.bedrooms, gte: parseInt(query.minBedrooms) };
        }
        if (query?.maxBedrooms) {
            where.bedrooms = { ...where.bedrooms, lte: parseInt(query.maxBedrooms) };
        }
        if (query?.minBathrooms) {
            where.bathrooms = {
                ...where.bathrooms,
                gte: parseInt(query.minBathrooms),
            };
        }
        if (query?.maxBathrooms) {
            where.bathrooms = {
                ...where.bathrooms,
                lte: parseInt(query.maxBathrooms),
            };
        }
        if (query?.city) {
            where.city = { contains: query.city, mode: 'insensitive' };
        }
        const [properties, total] = await Promise.all([
            this.prisma.property.findMany({
                where,
                include: {
                    _count: { select: { interests: true, appointments: true } },
                },
                orderBy: query?.sort === 'recent' ? { createdAt: 'desc' } : { price: 'asc' },
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.property.count({ where }),
        ]);
        const parsedProperties = properties.map((p) => this.parsePropertyData(p));
        return {
            success: true,
            message: 'Propiedades obtenidas',
            data: { properties: parsedProperties, total },
            error: null,
        };
    }
    async findOne(id, user) {
        const property = await this.prisma.property.findFirst({
            where: { id, tenantId: user.tenantId },
            include: {
                interests: { include: { client: true }, take: 10 },
                appointments: {
                    include: { client: true },
                    orderBy: { startDate: 'desc' },
                    take: 5,
                },
                _count: { select: { interests: true, appointments: true } },
            },
        });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada');
        }
        return {
            success: true,
            message: 'Propiedad encontrada',
            data: this.parsePropertyData(property),
            error: null,
        };
    }
    async update(id, user, dto) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const property = await this.prisma.property.findFirst({ where });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada o sin permisos de edición');
        }
        if (dto.type) {
            const validTypes = [
                'CASA',
                'APARTAMENTO',
                'TERRENO',
                'LOCAL',
                'OFICINA',
                'BODEGA',
            ];
            if (!validTypes.includes(dto.type)) {
                throw new common_1.BadRequestException(`Type debe ser uno de: ${validTypes.join(', ')}`);
            }
        }
        if (dto.operation) {
            const validOperations = ['VENTA', 'ALQUILER', 'VENTA_ALQUILER'];
            if (!validOperations.includes(dto.operation)) {
                throw new common_1.BadRequestException(`Operation debe ser uno de: ${validOperations.join(', ')}`);
            }
        }
        if (dto.status) {
            const validStatuses = [
                'DISPONIBLE',
                'RESERVADA',
                'VENDIDA',
                'ALQUILADA',
                'NO_DISPONIBLE',
            ];
            if (!validStatuses.includes(dto.status)) {
                throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
            }
        }
        if (dto.price !== undefined && dto.price <= 0) {
            throw new common_1.BadRequestException('El precio debe ser mayor a 0');
        }
        const data = { ...dto };
        if (dto.features)
            data.features = JSON.stringify(dto.features);
        if (dto.images)
            data.images = JSON.stringify(dto.images);
        const updated = await this.prisma.property.update({
            where: { id },
            data,
            include: { _count: { select: { interests: true, appointments: true } } },
        });
        return {
            success: true,
            message: 'Propiedad actualizada',
            data: this.parsePropertyData(updated),
            error: null,
        };
    }
    async remove(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const property = await this.prisma.property.findFirst({ where });
        if (!property) {
            throw new common_1.NotFoundException('Propiedad no encontrada o sin permisos de eliminación');
        }
        await this.prisma.property.update({
            where: { id },
            data: { isActive: false },
        });
        return {
            success: true,
            message: 'Propiedad eliminada',
            data: null,
            error: null,
        };
    }
    async getPropertiesByStatus(user, status) {
        const validStatuses = [
            'DISPONIBLE',
            'RESERVADA',
            'VENDIDA',
            'ALQUILADA',
            'NO_DISPONIBLE',
        ];
        if (!validStatuses.includes(status)) {
            throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
        }
        const properties = await this.prisma.property.findMany({
            where: { tenantId: user.tenantId, isActive: true, status },
            include: { _count: { select: { interests: true, appointments: true } } },
            orderBy: { createdAt: 'desc' },
        });
        return {
            success: true,
            message: `Propiedades con estado ${status}`,
            data: properties.map((p) => this.parsePropertyData(p)),
            error: null,
        };
    }
    async getPropertiesByType(user, type) {
        const validTypes = [
            'CASA',
            'APARTAMENTO',
            'TERRENO',
            'LOCAL',
            'OFICINA',
            'BODEGA',
        ];
        if (!validTypes.includes(type)) {
            throw new common_1.BadRequestException(`Type debe ser uno de: ${validTypes.join(', ')}`);
        }
        const properties = await this.prisma.property.findMany({
            where: { tenantId: user.tenantId, isActive: true, type },
            include: { _count: { select: { interests: true, appointments: true } } },
            orderBy: { createdAt: 'desc' },
        });
        return {
            success: true,
            message: `Propiedades tipo ${type}`,
            data: properties.map((p) => this.parsePropertyData(p)),
            error: null,
        };
    }
    async getMostInterestingProperties(user, limit = 10) {
        const properties = await this.prisma.property.findMany({
            where: { tenantId: user.tenantId, isActive: true },
            include: { _count: { select: { interests: true, appointments: true } } },
            orderBy: [
                { interests: { _count: 'desc' } },
                { appointments: { _count: 'desc' } },
            ],
            take: limit,
        });
        return {
            success: true,
            message: 'Propiedades más interesantes',
            data: properties.map((p) => this.parsePropertyData(p)),
            error: null,
        };
    }
    parsePropertyData(property) {
        return {
            ...property,
            features: property.features ? JSON.parse(property.features) : [],
            images: property.images ? JSON.parse(property.images) : [],
        };
    }
};
exports.PropertiesService = PropertiesService;
exports.PropertiesService = PropertiesService = PropertiesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PropertiesService);
//# sourceMappingURL=properties.service.js.map