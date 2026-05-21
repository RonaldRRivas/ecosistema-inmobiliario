import { InteractionsService } from './interactions.service';
import { CreateInteractionDto } from './dto/interaction.dto';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class InteractionsController {
    private readonly interactionsService;
    constructor(interactionsService: InteractionsService);
    create(user: UserContext, dto: CreateInteractionDto): Promise<{
        success: boolean;
        message: string;
        data: {
            client: {
                email: string | null;
                firstName: string;
                lastName: string;
                phone: string;
                tenantId: string;
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                whatsapp: string | null;
                source: string;
                notes: string | null;
                tags: string | null;
                userId: string;
            };
        } & {
            tenantId: string;
            id: string;
            createdAt: Date;
            userId: string;
            date: Date;
            description: string;
            type: string;
            metadata: string | null;
            clientId: string;
        };
        error: null;
    }>;
    findByClient(clientId: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            tenantId: string;
            id: string;
            createdAt: Date;
            userId: string;
            date: Date;
            description: string;
            type: string;
            metadata: string | null;
            clientId: string;
        }[];
        error: null;
    }>;
    findRecent(user: UserContext, limit?: number): Promise<{
        success: boolean;
        message: string;
        data: ({
            client: {
                email: string | null;
                firstName: string;
                lastName: string;
                phone: string;
                tenantId: string;
                id: string;
                isActive: boolean;
                createdAt: Date;
                updatedAt: Date;
                whatsapp: string | null;
                source: string;
                notes: string | null;
                tags: string | null;
                userId: string;
            };
        } & {
            tenantId: string;
            id: string;
            createdAt: Date;
            userId: string;
            date: Date;
            description: string;
            type: string;
            metadata: string | null;
            clientId: string;
        })[];
        error: null;
    }>;
}
