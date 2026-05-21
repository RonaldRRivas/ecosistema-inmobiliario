import { PrismaService } from '../prisma/prisma.service';
import { EmailService } from '../email/email.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { CreateProspectDto, UpdateProspectDto } from './dto/prospect.dto';
import { UserContext } from '../auth/decorators/current-user.decorator';
export declare class ProspectsService {
    private prisma;
    private emailService;
    private whatsappService;
    private readonly logger;
    constructor(prisma: PrismaService, emailService: EmailService, whatsappService: WhatsappService);
    create(user: UserContext, dto: CreateProspectDto): Promise<{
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
            updatedAt: Date;
            notes: string | null;
            userId: string;
            priority: string;
            clientId: string;
            stage: string;
            budget: number | null;
            propertyType: string | null;
            desiredArea: string | null;
            score: number;
        };
        error: null;
    }>;
    findAll(user: UserContext, query?: any): Promise<{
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
            updatedAt: Date;
            notes: string | null;
            userId: string;
            priority: string;
            clientId: string;
            stage: string;
            budget: number | null;
            propertyType: string | null;
            desiredArea: string | null;
            score: number;
        })[];
        error: null;
    }>;
    findByStage(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: any;
        error: null;
    }>;
    update(id: string, user: UserContext, dto: UpdateProspectDto): Promise<{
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
            updatedAt: Date;
            notes: string | null;
            userId: string;
            priority: string;
            clientId: string;
            stage: string;
            budget: number | null;
            propertyType: string | null;
            desiredArea: string | null;
            score: number;
        };
        error: null;
    }>;
    remove(id: string, user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
