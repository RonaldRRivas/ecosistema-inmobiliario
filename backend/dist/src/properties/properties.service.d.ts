import { PrismaService } from '../prisma/prisma.service';
import { CreatePropertyDto, UpdatePropertyDto } from './dto/property.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class PropertiesService {
    private prisma;
    private readonly logger;
    constructor(prisma: PrismaService);
    create(user: UserContext, dto: CreatePropertyDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            properties: any[];
            total: number;
        };
        error: null;
    }>;
    findOne(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    update(id: string, user: UserContext, dto: UpdatePropertyDto): Promise<{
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
    getPropertiesByStatus(user: UserContext, status: string): Promise<{
        success: boolean;
        message: string;
        data: any[];
        error: null;
    }>;
    getPropertiesByType(user: UserContext, type: string): Promise<{
        success: boolean;
        message: string;
        data: any[];
        error: null;
    }>;
    getMostInterestingProperties(user: UserContext, limit?: number): Promise<{
        success: boolean;
        message: string;
        data: any[];
        error: null;
    }>;
    private parsePropertyData;
}
