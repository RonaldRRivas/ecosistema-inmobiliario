import { ClientsService } from './clients.service';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class ClientsController {
    private readonly clientsService;
    constructor(clientsService: ClientsService);
    create(user: UserContext, dto: CreateClientDto): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    findAll(user: UserContext, query: any): Promise<{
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
}
