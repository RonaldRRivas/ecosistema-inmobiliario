import { TasksService } from './tasks.service';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(user: UserContext, createTaskDto: CreateTaskDto): Promise<{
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
    findAll(user: UserContext, query: any): Promise<{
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
    findOne(user: UserContext, id: string): Promise<{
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
    update(user: UserContext, id: string, updateTaskDto: UpdateTaskDto): Promise<{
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
    completeTask(user: UserContext, id: string): Promise<{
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
    remove(user: UserContext, id: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
