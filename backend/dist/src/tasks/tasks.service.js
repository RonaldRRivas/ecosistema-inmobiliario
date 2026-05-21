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
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TasksService = class TasksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(user, dto) {
        const validStatuses = ['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'];
        const validPriorities = ['ALTA', 'MEDIA', 'BAJA'];
        if (dto.status && !validStatuses.includes(dto.status)) {
            throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
        }
        if (dto.priority && !validPriorities.includes(dto.priority)) {
            throw new common_1.BadRequestException(`Priority debe ser uno de: ${validPriorities.join(', ')}`);
        }
        const task = await this.prisma.task.create({
            data: {
                ...dto,
                userId: user.id,
                tenantId: user.tenantId,
                status: dto.status || 'PENDIENTE',
                priority: dto.priority || 'MEDIA',
                dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
            },
        });
        return {
            success: true,
            message: 'Tarea creada exitosamente',
            data: task,
            error: null,
        };
    }
    async findAll(user, query) {
        const where = { tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        if (query?.status) {
            if (!['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'].includes(query.status)) {
                throw new common_1.BadRequestException('Status inválido');
            }
            where.status = query.status;
        }
        if (query?.priority) {
            if (!['ALTA', 'MEDIA', 'BAJA'].includes(query.priority)) {
                throw new common_1.BadRequestException('Priority inválida');
            }
            where.priority = query.priority;
        }
        if (query?.search) {
            where.OR = [
                { title: { contains: query.search, mode: 'insensitive' } },
                { description: { contains: query.search, mode: 'insensitive' } },
            ];
        }
        if (query?.overdue === 'true') {
            where.AND = [
                { status: { not: 'COMPLETADA' } },
                { dueDate: { lt: new Date() } },
            ];
        }
        const [tasks, total] = await Promise.all([
            this.prisma.task.findMany({
                where,
                orderBy: query?.sort === 'priority'
                    ? [{ priority: 'asc' }, { dueDate: 'asc' }]
                    : [{ dueDate: 'asc' }, { createdAt: 'desc' }],
                skip: query?.skip ? parseInt(query.skip) : 0,
                take: query?.take ? parseInt(query.take) : 50,
            }),
            this.prisma.task.count({ where }),
        ]);
        return {
            success: true,
            message: 'Tareas obtenidas',
            data: { tasks, total, page: query?.page || 1 },
            error: null,
        };
    }
    async findOne(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const task = await this.prisma.task.findFirst({ where });
        if (!task) {
            throw new common_1.NotFoundException('Tarea no encontrada');
        }
        return {
            success: true,
            message: 'Tarea encontrada',
            data: task,
            error: null,
        };
    }
    async update(id, user, dto) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const task = await this.prisma.task.findFirst({ where });
        if (!task) {
            throw new common_1.NotFoundException('Tarea no encontrada');
        }
        if (dto.status &&
            !['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'].includes(dto.status)) {
            throw new common_1.BadRequestException('Status inválido');
        }
        if (dto.priority && !['ALTA', 'MEDIA', 'BAJA'].includes(dto.priority)) {
            throw new common_1.BadRequestException('Priority inválida');
        }
        const data = { ...dto };
        if (dto.dueDate)
            data.dueDate = new Date(dto.dueDate);
        if (dto.status === 'COMPLETADA') {
            data.completedAt = new Date();
        }
        else if (dto.status && dto.status !== 'COMPLETADA') {
            data.completedAt = null;
        }
        const updated = await this.prisma.task.update({
            where: { id },
            data,
        });
        return {
            success: true,
            message: 'Tarea actualizada',
            data: updated,
            error: null,
        };
    }
    async remove(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const task = await this.prisma.task.findFirst({ where });
        if (!task) {
            throw new common_1.NotFoundException('Tarea no encontrada');
        }
        await this.prisma.task.delete({ where: { id } });
        return {
            success: true,
            message: 'Tarea eliminada',
            data: null,
            error: null,
        };
    }
    async getDueTasksToday(user) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const where = {
            tenantId: user.tenantId,
            status: { not: 'COMPLETADA' },
            dueDate: { gte: today, lt: tomorrow },
        };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const tasks = await this.prisma.task.findMany({
            where,
            orderBy: { priority: 'asc' },
        });
        return {
            success: true,
            message: 'Tareas de hoy obtenidas',
            data: tasks,
            error: null,
        };
    }
    async getOverdueTasks(user) {
        const where = {
            tenantId: user.tenantId,
            status: { not: 'COMPLETADA' },
            dueDate: { lt: new Date() },
        };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const tasks = await this.prisma.task.findMany({
            where,
            orderBy: [{ dueDate: 'asc' }, { priority: 'asc' }],
        });
        return {
            success: true,
            message: 'Tareas vencidas obtenidas',
            data: tasks,
            error: null,
        };
    }
    async completeTask(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const task = await this.prisma.task.findFirst({ where });
        if (!task) {
            throw new common_1.NotFoundException('Tarea no encontrada');
        }
        const updated = await this.prisma.task.update({
            where: { id },
            data: {
                status: 'COMPLETADA',
                completedAt: new Date(),
            },
        });
        return {
            success: true,
            message: 'Tarea marcada como completada',
            data: updated,
            error: null,
        };
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map