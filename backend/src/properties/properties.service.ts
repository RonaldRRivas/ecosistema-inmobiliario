import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePropertyDto, UpdatePropertyDto } from './dto/property.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class PropertiesService {
  private readonly logger = new Logger(PropertiesService.name);

  constructor(private prisma: PrismaService) {}

  async create(user: UserContext, dto: CreatePropertyDto) {
    // Validate required fields
    if (
      !dto.title ||
      !dto.address ||
      !dto.city ||
      !dto.type ||
      !dto.operation ||
      !dto.price
    ) {
      throw new BadRequestException(
        'Faltan campos requeridos: title, address, city, type, operation, price',
      );
    }

    // Validate enums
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
      throw new BadRequestException(
        `Type debe ser uno de: ${validTypes.join(', ')}`,
      );
    }

    if (!validOperations.includes(dto.operation)) {
      throw new BadRequestException(
        `Operation debe ser uno de: ${validOperations.join(', ')}`,
      );
    }

    // Validate price
    if (dto.price <= 0) {
      throw new BadRequestException('El precio debe ser mayor a 0');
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

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId, isActive: true };

    // Text search across multiple fields
    if (query?.search) {
      const searchTerm = query.search.trim();
      where.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { address: { contains: searchTerm, mode: 'insensitive' } },
        { city: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    // Filter by type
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
        throw new BadRequestException(
          `Type debe ser uno de: ${validTypes.join(', ')}`,
        );
      }
      where.type = query.type;
    }

    // Filter by operation
    if (query?.operation) {
      const validOperations = ['VENTA', 'ALQUILER', 'VENTA_ALQUILER'];
      if (!validOperations.includes(query.operation)) {
        throw new BadRequestException(
          `Operation debe ser uno de: ${validOperations.join(', ')}`,
        );
      }
      where.operation = query.operation;
    }

    // Filter by status
    if (query?.status) {
      const validStatuses = [
        'DISPONIBLE',
        'RESERVADA',
        'VENDIDA',
        'ALQUILADA',
        'NO_DISPONIBLE',
      ];
      if (!validStatuses.includes(query.status)) {
        throw new BadRequestException(
          `Status debe ser uno de: ${validStatuses.join(', ')}`,
        );
      }
      where.status = query.status;
    }

    // Price range filter
    if (query?.minPrice || query?.maxPrice) {
      where.price = {};
      if (query?.minPrice) where.price.gte = parseFloat(query.minPrice);
      if (query?.maxPrice) where.price.lte = parseFloat(query.maxPrice);
    }

    // Area range filter
    if (query?.minArea || query?.maxArea) {
      where.area = {};
      if (query?.minArea) where.area.gte = parseFloat(query.minArea);
      if (query?.maxArea) where.area.lte = parseFloat(query.maxArea);
    }

    // Bedrooms filter
    if (query?.minBedrooms) {
      where.bedrooms = { ...where.bedrooms, gte: parseInt(query.minBedrooms) };
    }
    if (query?.maxBedrooms) {
      where.bedrooms = { ...where.bedrooms, lte: parseInt(query.maxBedrooms) };
    }

    // Bathrooms filter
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

    // Filter by city
    if (query?.city) {
      where.city = { contains: query.city, mode: 'insensitive' };
    }

    const [properties, total] = await Promise.all([
      this.prisma.property.findMany({
        where,
        include: {
          _count: { select: { interests: true, appointments: true } },
        },
        orderBy:
          query?.sort === 'recent' ? { createdAt: 'desc' } : { price: 'asc' },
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

  async findOne(id: string, user: UserContext) {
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
      throw new NotFoundException('Propiedad no encontrada');
    }

    return {
      success: true,
      message: 'Propiedad encontrada',
      data: this.parsePropertyData(property),
      error: null,
    };
  }

  async update(id: string, user: UserContext, dto: UpdatePropertyDto) {
    const where: any = { id, tenantId: user.tenantId };

    // El Asesor sólo puede gestionar sus propias propiedades
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const property = await this.prisma.property.findFirst({ where });

    if (!property) {
      throw new NotFoundException(
        'Propiedad no encontrada o sin permisos de edición',
      );
    }

    // Validate enums if provided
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
        throw new BadRequestException(
          `Type debe ser uno de: ${validTypes.join(', ')}`,
        );
      }
    }

    if (dto.operation) {
      const validOperations = ['VENTA', 'ALQUILER', 'VENTA_ALQUILER'];
      if (!validOperations.includes(dto.operation)) {
        throw new BadRequestException(
          `Operation debe ser uno de: ${validOperations.join(', ')}`,
        );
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
        throw new BadRequestException(
          `Status debe ser uno de: ${validStatuses.join(', ')}`,
        );
      }
    }

    if (dto.price !== undefined && dto.price <= 0) {
      throw new BadRequestException('El precio debe ser mayor a 0');
    }

    const data: any = { ...dto };
    if (dto.features) data.features = JSON.stringify(dto.features);
    if (dto.images) data.images = JSON.stringify(dto.images);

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

  async remove(id: string, user: UserContext) {
    const where: any = { id, tenantId: user.tenantId };

    // El Asesor sólo puede gestionar sus propias propiedades
    if (user.role === 'ASESOR') {
      where.userId = user.id;
    }

    const property = await this.prisma.property.findFirst({ where });

    if (!property) {
      throw new NotFoundException(
        'Propiedad no encontrada o sin permisos de eliminación',
      );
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

  async getPropertiesByStatus(user: UserContext, status: string) {
    const validStatuses = [
      'DISPONIBLE',
      'RESERVADA',
      'VENDIDA',
      'ALQUILADA',
      'NO_DISPONIBLE',
    ];

    if (!validStatuses.includes(status)) {
      throw new BadRequestException(
        `Status debe ser uno de: ${validStatuses.join(', ')}`,
      );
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

  async getPropertiesByType(user: UserContext, type: string) {
    const validTypes = [
      'CASA',
      'APARTAMENTO',
      'TERRENO',
      'LOCAL',
      'OFICINA',
      'BODEGA',
    ];

    if (!validTypes.includes(type)) {
      throw new BadRequestException(
        `Type debe ser uno de: ${validTypes.join(', ')}`,
      );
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

  async getMostInterestingProperties(user: UserContext, limit: number = 10) {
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

  private parsePropertyData(property: any) {
    return {
      ...property,
      features: property.features ? JSON.parse(property.features) : [],
      images: property.images ? JSON.parse(property.images) : [],
    };
  }
}
