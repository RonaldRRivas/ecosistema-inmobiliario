import { PrismaService } from '../prisma/prisma.service';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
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
    findOne(id: string, user: UserContext): Promise<{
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
    update(id: string, data: any, user: UserContext): Promise<{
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
        };
        error: null;
    }>;
}
