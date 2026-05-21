import { PropertiesService } from './properties.service';
import { CreatePropertyDto, UpdatePropertyDto } from './dto/property.dto';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class PropertiesController {
    private readonly propertiesService;
    constructor(propertiesService: PropertiesService);
    create(user: UserContext, dto: CreatePropertyDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query: any): Promise<{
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
}
