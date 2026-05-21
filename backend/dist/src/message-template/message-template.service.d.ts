import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageTemplateDto, UpdateMessageTemplateDto } from './dto/message-template.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class MessageTemplateService {
    private prisma;
    constructor(prisma: PrismaService);
    create(user: UserContext, dto: CreateMessageTemplateDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            templates: any[];
            total: number;
        };
        error: null;
    }>;
    findOne(user: UserContext, id: string): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    update(user: UserContext, id: string, dto: UpdateMessageTemplateDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    remove(user: UserContext, id: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    interpolateTemplate(user: UserContext, templateId: string, variables: Record<string, string>): Promise<{
        success: boolean;
        message: string;
        data: {
            content: string;
            template: string;
        };
        error: null;
    }>;
    getTemplatesByChannel(user: UserContext, channel: string): Promise<{
        success: boolean;
        message: string;
        data: any[];
        error: null;
    }>;
    private parseTemplate;
}
