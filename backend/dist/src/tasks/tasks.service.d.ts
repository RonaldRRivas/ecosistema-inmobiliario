import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class TasksService {
    private prisma;
    constructor(prisma: PrismaService);
    create(user: UserContext, dto: CreateTaskDto): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        };
        error: null;
    }>;
    findAll(user: UserContext, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            tasks: {
                tenantId: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                title: string;
                description: string | null;
                status: string;
                priority: string;
                dueDate: Date | null;
                completedAt: Date | null;
            }[];
            total: number;
            page: any;
        };
        error: null;
    }>;
    findOne(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        };
        error: null;
    }>;
    update(id: string, user: UserContext, dto: UpdateTaskDto): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        };
        error: null;
    }>;
    remove(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    getDueTasksToday(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        }[];
        error: null;
    }>;
    getOverdueTasks(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        }[];
        error: null;
    }>;
    completeTask(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            title: string;
            description: string | null;
            status: string;
            priority: string;
            dueDate: Date | null;
            completedAt: Date | null;
        };
        error: null;
    }>;
}
