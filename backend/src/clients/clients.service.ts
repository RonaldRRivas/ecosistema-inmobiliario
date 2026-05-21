import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class ClientsService {
  private readonly logger = new Logger(ClientsService.name);

  constructor(private prisma: PrismaService) {}

  async create(user: UserContext, dto: CreateClientDto) {
    // Validate that phone or email is provided
    if (!dto.phone && !dto.email) {
      throw new BadRequestException(
        'Debes proporcionar al menos un teléfono o email',
      );
    }

    // Check for duplicates inside the tenant
    if (dto.email) {
      const existingEmail = await this.prisma.client.findFirst({
        where: { email: dto.email, tenantId: user.tenantId, isActive: true },
      });
      if (existingEmail) {
        throw new BadRequestException(
          'Un cliente con este email ya existe en tu inmobiliaria',
        );
      }
    }

    if (dto.phone) {
      const existingPhone = await this.prisma.client.findFirst({
        where: { phone: dto.phone, tenantId: user.tenantId, isActive: true },
      });
      if (existingPhone) {
        throw new BadRequestException(
          'Un cliente con este teléfono ya existe en tu inmobiliaria',
        );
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

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId, isActive: true };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    // Full-text search across multiple fields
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

    // Filter by source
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
        throw new BadRequestException(
          `Source debe ser uno de: ${validSources.join(', ')}`,
        );
      }
      where.source = query.source;
    }

    // Filter by tags
    if (query?.tags) {
      const tagsArray =
        typeof query.tags === 'string' ? [query.tags] : query.tags;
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
        orderBy:
          query?.sort === 'recent'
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

  async findOne(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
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
      throw new NotFoundException('Cliente no encontrado');
    }

    return {
      success: true,
      message: 'Cliente encontrado',
      data: this.parseClientTags(client),
      error: null,
    };
  }

  async update(id: string, user: UserContext, dto: UpdateClientDto) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const client = await this.prisma.client.findFirst({ where });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Check for duplicate email inside tenant if changed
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
        throw new BadRequestException(
          'Otro cliente con este email ya existe en tu inmobiliaria',
        );
      }
    }

    // Check for duplicate phone inside tenant if changed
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
        throw new BadRequestException(
          'Otro cliente con este teléfono ya existe en tu inmobiliaria',
        );
      }
    }

    const data: any = { ...dto };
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

  async remove(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const client = await this.prisma.client.findFirst({ where });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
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

  async findByEmail(email: string, user: UserContext) {
    const where: any = { email, tenantId: user.tenantId, isActive: true };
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
      throw new NotFoundException('Cliente no encontrado');
    }

    return {
      success: true,
      message: 'Cliente encontrado',
      data: this.parseClientTags(client),
      error: null,
    };
  }

  async findByPhone(phone: string, user: UserContext) {
    const where: any = { phone, tenantId: user.tenantId, isActive: true };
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
      throw new NotFoundException('Cliente no encontrado');
    }

    return {
      success: true,
      message: 'Cliente encontrado',
      data: this.parseClientTags(client),
      error: null,
    };
  }

  async addTag(id: string, user: UserContext, tag: string) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const client = await this.prisma.client.findFirst({ where });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    const tags = client.tags ? JSON.parse(client.tags) : [];

    if (tags.includes(tag)) {
      throw new BadRequestException('El cliente ya tiene este tag');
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

  async removeTag(id: string, user: UserContext, tag: string) {
    const where: any = { id, tenantId: user.tenantId };
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const client = await this.prisma.client.findFirst({ where });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    const tags = client.tags ? JSON.parse(client.tags) : [];

    if (!tags.includes(tag)) {
      throw new BadRequestException('El cliente no tiene este tag');
    }

    const updatedTags = tags.filter((t: string) => t !== tag);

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

  private parseClientTags(client: any) {
    return {
      ...client,
      tags: client.tags ? JSON.parse(client.tags) : [],
    };
  }
}
