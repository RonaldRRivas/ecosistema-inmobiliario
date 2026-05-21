import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePropertyInterestDto,
  UpdatePropertyInterestDto,
} from './dto/property-interest.dto';

@Injectable()
export class PropertyInterestService {
  constructor(private prisma: PrismaService) {}

  async addInterest(
    userId: string,
    clientId: string,
    dto: CreatePropertyInterestDto,
  ) {
    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, userId },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Verify property belongs to user
    const property = await this.prisma.property.findFirst({
      where: { id: dto.propertyId, userId },
    });

    if (!property) {
      throw new NotFoundException('Propiedad no encontrada');
    }

    // Check if interest already exists
    const existingInterest = await this.prisma.propertyInterest.findUnique({
      where: {
        clientId_propertyId: {
          clientId,
          propertyId: dto.propertyId,
        },
      },
    });

    if (existingInterest) {
      throw new BadRequestException(
        'Cliente ya tiene interés registrado en esta propiedad',
      );
    }

    // Validate rating if provided
    if (dto.rating && (dto.rating < 1 || dto.rating > 5)) {
      throw new BadRequestException('Rating debe estar entre 1 y 5');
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

  async getClientInterests(userId: string, clientId: string, query?: any) {
    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, userId },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    const where: any = { clientId };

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

  async getPropertyInterests(userId: string, propertyId: string, query?: any) {
    // Verify property belongs to user
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, userId },
    });

    if (!property) {
      throw new NotFoundException('Propiedad no encontrada');
    }

    const where: any = { propertyId };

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

  async updateInterest(
    userId: string,
    clientId: string,
    propertyId: string,
    dto: UpdatePropertyInterestDto,
  ) {
    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, userId },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Verify property belongs to user
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, userId },
    });

    if (!property) {
      throw new NotFoundException('Propiedad no encontrada');
    }

    // Verify interest exists
    const interest = await this.prisma.propertyInterest.findUnique({
      where: {
        clientId_propertyId: {
          clientId,
          propertyId,
        },
      },
    });

    if (!interest) {
      throw new NotFoundException('Interés de propiedad no encontrado');
    }

    // Validate rating if provided
    if (dto.rating && (dto.rating < 1 || dto.rating > 5)) {
      throw new BadRequestException('Rating debe estar entre 1 y 5');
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

  async removeInterest(userId: string, clientId: string, propertyId: string) {
    // Verify client belongs to user
    const client = await this.prisma.client.findFirst({
      where: { id: clientId, userId },
    });

    if (!client) {
      throw new NotFoundException('Cliente no encontrado');
    }

    // Verify property belongs to user
    const property = await this.prisma.property.findFirst({
      where: { id: propertyId, userId },
    });

    if (!property) {
      throw new NotFoundException('Propiedad no encontrada');
    }

    // Verify interest exists
    const interest = await this.prisma.propertyInterest.findUnique({
      where: {
        clientId_propertyId: {
          clientId,
          propertyId,
        },
      },
    });

    if (!interest) {
      throw new NotFoundException('Interés de propiedad no encontrado');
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

  async getTopPropertiesByInterest(userId: string, limit: number = 10) {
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

    // Get full property details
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
}
