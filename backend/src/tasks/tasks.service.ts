import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(user: UserContext, dto: CreateTaskDto) {
    // Validate status and priority enums
    const validStatuses = ['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'];
    const validPriorities = ['ALTA', 'MEDIA', 'BAJA'];

    if (dto.status && !validStatuses.includes(dto.status)) {
      throw new BadRequestException(
        `Status debe ser uno de: ${validStatuses.join(', ')}`,
      );
    }

    if (dto.priority && !validPriorities.includes(dto.priority)) {
      throw new BadRequestException(
        `Priority debe ser uno de: ${validPriorities.join(', ')}`,
      );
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

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    if (query?.status) {
      if (!['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'].includes(query.status)) {
        throw new BadRequestException('Status inválido');
      }
      where.status = query.status;
    }

    if (query?.priority) {
      if (!['ALTA', 'MEDIA', 'BAJA'].includes(query.priority)) {
        throw new BadRequestException('Priority inválida');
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
        orderBy:
          query?.sort === 'priority'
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

  async findOne(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const task = await this.prisma.task.findFirst({ where });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    return {
      success: true,
      message: 'Tarea encontrada',
      data: task,
      error: null,
    };
  }

  async update(id: string, user: UserContext, dto: UpdateTaskDto) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const task = await this.prisma.task.findFirst({ where });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    // Validate status and priority if provided
    if (
      dto.status &&
      !['PENDIENTE', 'EN_PROGRESO', 'COMPLETADA'].includes(dto.status)
    ) {
      throw new BadRequestException('Status inválido');
    }

    if (dto.priority && !['ALTA', 'MEDIA', 'BAJA'].includes(dto.priority)) {
      throw new BadRequestException('Priority inválida');
    }

    const data: any = { ...dto };
    if (dto.dueDate) data.dueDate = new Date(dto.dueDate);

    // Auto-set completedAt when marking as COMPLETADA
    if (dto.status === 'COMPLETADA') {
      data.completedAt = new Date();
    } else if (dto.status && dto.status !== 'COMPLETADA') {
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

  async remove(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const task = await this.prisma.task.findFirst({ where });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
    }

    await this.prisma.task.delete({ where: { id } });

    return {
      success: true,
      message: 'Tarea eliminada',
      data: null,
      error: null,
    };
  }

  async getDueTasksToday(user: UserContext) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const where: any = {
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

  async getOverdueTasks(user: UserContext) {
    const where: any = {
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

  async completeTask(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const task = await this.prisma.task.findFirst({ where });

    if (!task) {
      throw new NotFoundException('Tarea no encontrada');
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
}
