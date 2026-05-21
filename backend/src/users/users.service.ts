import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAll(user: UserContext) {
    // Only ADMIN can see all users in the tenant
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo administradores pueden listar usuarios',
      );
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

  async findOne(id: string, user: UserContext) {
    // Users can only view themselves, ADMINs can view anyone in the same tenant
    if (user.id !== id && user.role !== 'ADMIN') {
      throw new ForbiddenException('No tienes permiso para ver este usuario');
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
      throw new NotFoundException('Usuario no encontrado');
    }

    return {
      success: true,
      message: 'Usuario encontrado',
      data: userRecord,
      error: null,
    };
  }

  async update(id: string, data: any, user: UserContext) {
    // Users can only update themselves, ADMINs can update anyone in the same tenant
    if (user.id !== id && user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'No tienes permiso para actualizar este usuario',
      );
    }

    // Verify user belongs to tenant
    const userRecord = await this.prisma.user.findFirst({
      where: { id, tenantId: user.tenantId },
    });

    if (!userRecord) {
      throw new NotFoundException('Usuario no encontrado');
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
}
