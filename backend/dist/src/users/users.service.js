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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let UsersService = class UsersService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(user) {
        if (user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('Solo administradores pueden listar usuarios');
        }
        const users = await this.prisma.user.findMany({
            where: { tenantId: user.tenantId, isActive: true },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                role: true,
                isActive: true,
                createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        return {
            success: true,
            message: 'Usuarios obtenidos',
            data: users,
            error: null,
        };
    }
    async findOne(id, user) {
        if (user.id !== id && user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('No tienes permiso para ver este usuario');
        }
        const userRecord = await this.prisma.user.findFirst({
            where: { id, tenantId: user.tenantId },
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                role: true,
                isActive: true,
                createdAt: true,
                _count: {
                    select: {
                        clients: true,
                        properties: true,
                        appointments: true,
                        prospects: true,
                    },
                },
            },
        });
        if (!userRecord) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        return {
            success: true,
            message: 'Usuario encontrado',
            data: userRecord,
            error: null,
        };
    }
    async update(id, data, user) {
        if (user.id !== id && user.role !== 'ADMIN') {
            throw new common_1.ForbiddenException('No tienes permiso para actualizar este usuario');
        }
        const userRecord = await this.prisma.user.findFirst({
            where: { id, tenantId: user.tenantId },
        });
        if (!userRecord) {
            throw new common_1.NotFoundException('Usuario no encontrado');
        }
        const updated = await this.prisma.user.update({
            where: { id },
            data,
            select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
                phone: true,
                avatar: true,
                role: true,
                isActive: true,
            },
        });
        return {
            success: true,
            message: 'Usuario actualizado',
            data: updated,
            error: null,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], UsersService);
//# sourceMappingURL=users.service.js.map