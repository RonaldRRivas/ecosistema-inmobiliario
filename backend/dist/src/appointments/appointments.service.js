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
var AppointmentsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const email_service_1 = require("../email/email.service");
const whatsapp_service_1 = require("../whatsapp/whatsapp.service");
let AppointmentsService = AppointmentsService_1 = class AppointmentsService {
    prisma;
    emailService;
    whatsappService;
    logger = new common_1.Logger(AppointmentsService_1.name);
    constructor(prisma, emailService, whatsappService) {
        this.prisma = prisma;
        this.emailService = emailService;
        this.whatsappService = whatsappService;
    }
    async create(user, dto) {
        if (!dto.title || !dto.startDate || !dto.endDate || !dto.clientId) {
            throw new common_1.BadRequestException('Faltan campos requeridos: title, startDate, endDate, clientId');
        }
        const startDate = new Date(dto.startDate);
        const endDate = new Date(dto.endDate);
        if (startDate >= endDate) {
            throw new common_1.BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
        }
        const clientWhere = { id: dto.clientId, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            clientWhere.userId = user.id;
        }
        const client = await this.prisma.client.findFirst({
            where: clientWhere,
        });
        if (!client) {
            throw new common_1.NotFoundException('Cliente no encontrado');
        }
        if (dto.propertyId) {
            const property = await this.prisma.property.findFirst({
                where: { id: dto.propertyId, tenantId: user.tenantId },
            });
            if (!property) {
                throw new common_1.NotFoundException('Propiedad no encontrada');
            }
        }
        const overlappingAppointmentWhere = {
            tenantId: user.tenantId,
            clientId: dto.clientId,
            status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
            OR: [
                {
                    startDate: { lt: endDate },
                    endDate: { gt: startDate },
                },
            ],
        };
        if (user.role === 'ASESOR') {
            overlappingAppointmentWhere.userId = user.id;
        }
        const overlappingAppointment = await this.prisma.appointment.findFirst({
            where: overlappingAppointmentWhere,
        });
        if (overlappingAppointment) {
            throw new common_1.ConflictException('El cliente tiene una cita programada en ese horario');
        }
        if (dto.propertyId) {
            const overlappingPropertyAppointmentWhere = {
                tenantId: user.tenantId,
                propertyId: dto.propertyId,
                status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
                OR: [
                    {
                        startDate: { lt: endDate },
                        endDate: { gt: startDate },
                    },
                ],
            };
            if (user.role === 'ASESOR') {
                overlappingPropertyAppointmentWhere.userId = user.id;
            }
            const overlappingPropertyAppointment = await this.prisma.appointment.findFirst({
                where: overlappingPropertyAppointmentWhere,
            });
            if (overlappingPropertyAppointment) {
                throw new common_1.ConflictException('La propiedad tiene una cita programada en ese horario');
            }
        }
        const appointment = await this.prisma.appointment.create({
            data: {
                ...dto,
                startDate,
                endDate,
                userId: user.id,
                tenantId: user.tenantId,
                status: dto.status || 'PROGRAMADA',
            },
            include: { client: true, property: true },
        });
        if (appointment.client?.email) {
            try {
                await this.emailService.sendAppointmentReminder(appointment.client.email, `${appointment.client.firstName} ${appointment.client.lastName}`, appointment.startDate, appointment.property?.title || 'Propiedad Especificada');
            }
            catch (error) {
                this.logger.warn(`Failed to send appointment email: ${error.message}`);
            }
        }
        if (appointment.client?.whatsapp) {
            try {
                await this.whatsappService.sendAppointmentReminder(appointment.client.whatsapp, appointment.client.firstName, appointment.startDate, appointment.property?.title || 'Propiedad Especificada');
            }
            catch (error) {
                this.logger.warn(`Failed to send appointment WhatsApp: ${error.message}`);
            }
        }
        await this.prisma.interaction.create({
            data: {
                type: 'VISITA',
                description: `Cita creada: ${appointment.title}`,
                clientId: appointment.clientId,
                userId: user.id,
                tenantId: user.tenantId,
                metadata: JSON.stringify({
                    appointmentId: appointment.id,
                    propertyId: appointment.propertyId,
                }),
            },
        });
        return {
            success: true,
            message: 'Cita creada exitosamente',
            data: appointment,
            error: null,
        };
    }
    async findAll(user, query) {
        const where = { tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        if (query?.status) {
            const validStatuses = [
                'PROGRAMADA',
                'CONFIRMADA',
                'COMPLETADA',
                'CANCELADA',
                'NO_ASISTIO',
            ];
            if (!validStatuses.includes(query.status)) {
                throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
            }
            where.status = query.status;
        }
        if (query?.type) {
            const validTypes = ['VISITA', 'REUNION', 'LLAMADA', 'FIRMA', 'OTRO'];
            if (!validTypes.includes(query.type)) {
                throw new common_1.BadRequestException(`Type debe ser uno de: ${validTypes.join(', ')}`);
            }
            where.type = query.type;
        }
        if (query?.from) {
            where.startDate = { ...where.startDate, gte: new Date(query.from) };
        }
        if (query?.to) {
            where.endDate = { ...where.endDate, lte: new Date(query.to) };
        }
        if (query?.clientId)
            where.clientId = query.clientId;
        if (query?.propertyId)
            where.propertyId = query.propertyId;
        const appointments = await this.prisma.appointment.findMany({
            where,
            include: { client: true, property: true },
            orderBy: { startDate: 'asc' },
            skip: query?.skip ? parseInt(query.skip) : 0,
            take: query?.take ? parseInt(query.take) : 50,
        });
        return {
            success: true,
            message: 'Citas obtenidas',
            data: appointments,
            error: null,
        };
    }
    async findToday(user) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const where = {
            tenantId: user.tenantId,
            startDate: { gte: today, lt: tomorrow },
            status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
        };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointments = await this.prisma.appointment.findMany({
            where,
            include: { client: true, property: true },
            orderBy: { startDate: 'asc' },
        });
        return {
            success: true,
            message: 'Citas de hoy',
            data: appointments,
            error: null,
        };
    }
    async findUpcoming(user, daysAhead = 7) {
        const today = new Date();
        const future = new Date();
        future.setDate(future.getDate() + daysAhead);
        const where = {
            tenantId: user.tenantId,
            startDate: { gte: today, lte: future },
            status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
        };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointments = await this.prisma.appointment.findMany({
            where,
            include: { client: true, property: true },
            orderBy: { startDate: 'asc' },
        });
        return {
            success: true,
            message: `Citas próximas (${daysAhead} días)`,
            data: appointments,
            error: null,
        };
    }
    async findOne(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointment = await this.prisma.appointment.findFirst({
            where,
            include: { client: true, property: true },
        });
        if (!appointment)
            throw new common_1.NotFoundException('Cita no encontrada');
        return {
            success: true,
            message: 'Cita encontrada',
            data: appointment,
            error: null,
        };
    }
    async update(id, user, dto) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointment = await this.prisma.appointment.findFirst({ where });
        if (!appointment)
            throw new common_1.NotFoundException('Cita no encontrada');
        const startDate = dto.startDate
            ? new Date(dto.startDate)
            : appointment.startDate;
        const endDate = dto.endDate ? new Date(dto.endDate) : appointment.endDate;
        if (dto.startDate || dto.endDate) {
            if (startDate >= endDate) {
                throw new common_1.BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
            }
            const overlappingAppointmentWhere = {
                tenantId: user.tenantId,
                clientId: appointment.clientId,
                id: { not: id },
                status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
                OR: [
                    {
                        startDate: { lt: endDate },
                        endDate: { gt: startDate },
                    },
                ],
            };
            if (user.role === 'ASESOR') {
                overlappingAppointmentWhere.userId = user.id;
            }
            const overlappingAppointment = await this.prisma.appointment.findFirst({
                where: overlappingAppointmentWhere,
            });
            if (overlappingAppointment) {
                throw new common_1.ConflictException('El cliente tiene otra cita programada en ese horario');
            }
        }
        if (dto.status) {
            const validStatuses = [
                'PROGRAMADA',
                'CONFIRMADA',
                'COMPLETADA',
                'CANCELADA',
                'NO_ASISTIO',
            ];
            if (!validStatuses.includes(dto.status)) {
                throw new common_1.BadRequestException(`Status debe ser uno de: ${validStatuses.join(', ')}`);
            }
        }
        const data = { ...dto };
        if (dto.startDate)
            data.startDate = startDate;
        if (dto.endDate)
            data.endDate = endDate;
        const updated = await this.prisma.appointment.update({
            where: { id },
            data,
            include: { client: true, property: true },
        });
        return {
            success: true,
            message: 'Cita actualizada',
            data: updated,
            error: null,
        };
    }
    async remove(id, user) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointment = await this.prisma.appointment.findFirst({ where });
        if (!appointment)
            throw new common_1.NotFoundException('Cita no encontrada');
        await this.prisma.appointment.delete({ where: { id } });
        return {
            success: true,
            message: 'Cita eliminada',
            data: null,
            error: null,
        };
    }
    async checkAvailability(user, clientId, startDate, endDate, propertyId) {
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (start >= end) {
            throw new common_1.BadRequestException('La fecha de inicio debe ser anterior a la fecha de fin');
        }
        const conflictsWhere = {
            tenantId: user.tenantId,
            clientId,
            status: { in: ['PROGRAMADA', 'CONFIRMADA'] },
            OR: [
                {
                    startDate: { lt: end },
                    endDate: { gt: start },
                },
            ],
        };
        if (user.role === 'ASESOR') {
            conflictsWhere.userId = user.id;
        }
        const conflicts = await this.prisma.appointment.findMany({
            where: conflictsWhere,
        });
        return {
            success: true,
            message: 'Disponibilidad verificada',
            data: { available: conflicts.length === 0, conflicts },
            error: null,
        };
    }
    async cancelAppointment(id, user, reason) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointment = await this.prisma.appointment.findFirst({
            where,
            include: { client: true },
        });
        if (!appointment) {
            throw new common_1.NotFoundException('Cita no encontrada');
        }
        if (appointment.status === 'CANCELADA') {
            throw new common_1.BadRequestException('La cita ya ha sido cancelada');
        }
        const updated = await this.prisma.appointment.update({
            where: { id },
            data: { status: 'CANCELADA' },
            include: { client: true, property: true },
        });
        await this.prisma.interaction.create({
            data: {
                type: 'NOTA',
                description: `Cita cancelada: ${appointment.title} - ${reason || 'Sin razón especificada'}`,
                clientId: appointment.clientId,
                userId: user.id,
                tenantId: user.tenantId,
            },
        });
        return {
            success: true,
            message: 'Cita cancelada',
            data: updated,
            error: null,
        };
    }
    async completeAppointment(id, user, notes) {
        const where = { id, tenantId: user.tenantId };
        if (user.role === 'ASESOR') {
            where.userId = user.id;
        }
        const appointment = await this.prisma.appointment.findFirst({
            where,
            include: { client: true },
        });
        if (!appointment) {
            throw new common_1.NotFoundException('Cita no encontrada');
        }
        const updated = await this.prisma.appointment.update({
            where: { id },
            data: { status: 'COMPLETADA' },
            include: { client: true, property: true },
        });
        await this.prisma.interaction.create({
            data: {
                type: 'VISITA',
                description: `Cita completada: ${appointment.title} - ${notes || 'Sin notas'}`,
                clientId: appointment.clientId,
                userId: user.id,
                tenantId: user.tenantId,
            },
        });
        return {
            success: true,
            message: 'Cita marcada como completada',
            data: updated,
            error: null,
        };
    }
};
exports.AppointmentsService = AppointmentsService;
exports.AppointmentsService = AppointmentsService = AppointmentsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService,
        whatsapp_service_1.WhatsappService])
], AppointmentsService);
//# sourceMappingURL=appointments.service.js.map