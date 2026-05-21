import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateMessageTemplateDto,
  UpdateMessageTemplateDto,
} from './dto/message-template.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';

@Injectable()
export class MessageTemplateService {
  constructor(private prisma: PrismaService) {}

  async create(user: UserContext, dto: CreateMessageTemplateDto) {
    // Only ADMIN can create templates
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo administradores pueden crear plantillas',
      );
    }

    // Validate channel
    const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];

    if (!validChannels.includes(dto.channel)) {
      throw new BadRequestException(
        `Channel debe ser uno de: ${validChannels.join(', ')}`,
      );
    }

    const template = await this.prisma.messageTemplate.create({
      data: {
        name: dto.name,
        channel: dto.channel,
        subject: dto.subject,
        body: dto.body,
        variables: dto.variables ? JSON.stringify(dto.variables) : null,
        tenantId: user.tenantId,
      },
    });

    return {
      success: true,
      message: 'Plantilla de mensaje creada exitosamente',
      data: this.parseTemplate(template),
      error: null,
    };
  }

  async findAll(user: UserContext, query?: any) {
    const where: any = { tenantId: user.tenantId };

    if (query?.channel) {
      if (!['WHATSAPP', 'EMAIL', 'SMS'].includes(query.channel)) {
        throw new BadRequestException('Channel inválido');
      }
      where.channel = query.channel;
    }

    if (query?.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { body: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    const [templates, total] = await Promise.all([
      this.prisma.messageTemplate.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: query?.skip ? parseInt(query.skip) : 0,
        take: query?.take ? parseInt(query.take) : 50,
      }),
      this.prisma.messageTemplate.count({ where }),
    ]);

    const parsedTemplates = templates.map((t) => this.parseTemplate(t));

    return {
      success: true,
      message: 'Plantillas de mensaje obtenidas',
      data: { templates: parsedTemplates, total },
      error: null,
    };
  }

  async findOne(user: UserContext, id: string) {
    const template = await this.prisma.messageTemplate.findFirst({
      where: { id, tenantId: user.tenantId },
    });

    if (!template) {
      throw new NotFoundException('Plantilla de mensaje no encontrada');
    }

    return {
      success: true,
      message: 'Plantilla de mensaje encontrada',
      data: this.parseTemplate(template),
      error: null,
    };
  }

  async update(user: UserContext, id: string, dto: UpdateMessageTemplateDto) {
    // Only ADMIN can update templates
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo administradores pueden actualizar plantillas',
      );
    }

    const template = await this.prisma.messageTemplate.findFirst({
      where: { id, tenantId: user.tenantId },
    });

    if (!template) {
      throw new NotFoundException('Plantilla de mensaje no encontrada');
    }

    // Validate channel if provided
    if (dto.channel) {
      const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];
      if (!validChannels.includes(dto.channel)) {
        throw new BadRequestException(
          `Channel debe ser uno de: ${validChannels.join(', ')}`,
        );
      }
    }

    const data: any = { ...dto };
    if (dto.variables) {
      data.variables = JSON.stringify(dto.variables);
    }

    const updated = await this.prisma.messageTemplate.update({
      where: { id },
      data,
    });

    return {
      success: true,
      message: 'Plantilla de mensaje actualizada',
      data: this.parseTemplate(updated),
      error: null,
    };
  }

  async remove(user: UserContext, id: string) {
    // Only ADMIN can delete templates
    if (user.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Solo administradores pueden eliminar plantillas',
      );
    }

    const template = await this.prisma.messageTemplate.findFirst({
      where: { id, tenantId: user.tenantId },
    });

    if (!template) {
      throw new NotFoundException('Plantilla de mensaje no encontrada');
    }

    await this.prisma.messageTemplate.delete({
      where: { id },
    });

    return {
      success: true,
      message: 'Plantilla de mensaje eliminada',
      data: null,
      error: null,
    };
  }

  async interpolateTemplate(
    user: UserContext,
    templateId: string,
    variables: Record<string, string>,
  ) {
    const template = await this.prisma.messageTemplate.findFirst({
      where: { id: templateId, tenantId: user.tenantId },
    });

    if (!template) {
      throw new NotFoundException('Plantilla de mensaje no encontrada');
    }

    let content = template.body;

    // Replace variables like {{clientName}}, {{propertyTitle}}, etc.
    Object.keys(variables).forEach((key) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      content = content.replace(regex, variables[key]);
    });

    return {
      success: true,
      message: 'Plantilla interpolada',
      data: { content, template: template.name },
      error: null,
    };
  }

  async getTemplatesByChannel(user: UserContext, channel: string) {
    const validChannels = ['WHATSAPP', 'EMAIL', 'SMS'];

    if (!validChannels.includes(channel)) {
      throw new BadRequestException(
        `Channel debe ser uno de: ${validChannels.join(', ')}`,
      );
    }

    const templates = await this.prisma.messageTemplate.findMany({
      where: { channel, tenantId: user.tenantId },
      orderBy: { createdAt: 'desc' },
    });

    return {
      success: true,
      message: `Plantillas de ${channel} obtenidas`,
      data: templates.map((t) => this.parseTemplate(t)),
      error: null,
    };
  }

  private parseTemplate(template: any) {
    return {
      ...template,
      variables: template.variables ? JSON.parse(template.variables) : [],
    };
  }
}
