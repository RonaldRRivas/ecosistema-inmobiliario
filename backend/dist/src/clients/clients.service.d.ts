import { PrismaService } from '../prisma/prisma.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class ClientsService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(user: UserContext, dto: CreateClientDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            clients: any[];
            total: number;
            page: any;
        };
        error: null;
    }>;
    findOne(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    update(id: string, user: UserContext, dto: UpdateClientDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    remove(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    findByEmail(email: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findByPhone(phone: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    addTag(id: string, user: UserContext, tag: string): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    removeTag(id: string, user: UserContext, tag: string): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    private parseClientTags;
}
