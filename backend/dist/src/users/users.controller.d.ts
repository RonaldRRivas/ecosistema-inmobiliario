import { UsersService } from './users.service';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    findAll(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            id: string;
            avatar: string | null;
            role: string;
            isActive: boolean;
            createdAt: Date;
        }[];
        error: null;
    }>;
    findOne(user: UserContext, id: string): Promise<{
        success: boolean;
        message: string;
        data: {
            email: string;
            firstName: string;
            lastName: string;
            phone: string | null;
            id: string;
            avatar: string | null;
            role: string;
            isActive: boolean;
            createdAt: Date;
            _count: {
                clients: number;
                properties: number;
                appointments: number;
                prospects: number;
            };
        };
        error: null;
    }>;
}
