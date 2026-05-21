import { MessageTemplateService } from './message-template.service';
import { CreateMessageTemplateDto, UpdateMessageTemplateDto } from './dto/message-template.dto';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class MessageTemplateController {
    private readonly messageTemplateService;
    constructor(messageTemplateService: MessageTemplateService);
    create(user: UserContext, createDto: CreateMessageTemplateDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query: any): Promise<{
        success: boolean;
        message: string;
        data: {
            templates: any[];
            total: number;
        };
        error: null;
    }>;
    getTemplatesByChannel(user: UserContext, channel: string): Promise<{
        success: boolean;
        message: string;
        data: any[];
        error: null;
    }>;
    findOne(user: UserContext, id: string): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    interpolateTemplate(user: UserContext, id: string, body: {
        variables: Record<string, string>;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            content: string;
            template: string;
        };
        error: null;
    }>;
    update(user: UserContext, id: string, updateDto: UpdateMessageTemplateDto): Promise<{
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
}
