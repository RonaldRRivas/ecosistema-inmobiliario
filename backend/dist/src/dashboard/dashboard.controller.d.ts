import { DashboardService } from './dashboard.service';
import type { UserContext } from '../auth/decorators/current-user.decorator';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getStats(user: UserContext): Promise<{
        success: boolean;
        message: string;
        data: {
            kpis: {
                totalClients: number;
                totalProperties: number;
                availableProperties: number;
                todayAppointments: number;
                newProspects: number;
                activeProspects: number;
            };
            recentActivity: ({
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
            upcomingAppointments: ({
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
                property: {
                    tenantId: string;
                    id: string;
                    isActive: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    userId: string;
                    title: string;
                    description: string | null;
                    type: string;
                    operation: string;
                    status: string;
                    price: number;
                    currency: string;
                    area: number | null;
                    bedrooms: number | null;
                    bathrooms: number | null;
                    parkingSpaces: number | null;
                    address: string;
                    city: string;
                    state: string;
                    zipCode: string | null;
                    latitude: number | null;
                    longitude: number | null;
                    features: string | null;
                    images: string | null;
                    isPublished: boolean;
                } | null;
            } & {
                tenantId: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
                userId: string;
                startDate: Date;
                title: string;
                description: string | null;
                type: string;
                status: string;
                clientId: string;
                endDate: Date;
                location: string | null;
                propertyId: string | null;
                googleEventId: string | null;
                reminderSent: boolean;
            })[];
            charts: {
                propertiesByStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.PropertyGroupByOutputType, "status"[]> & {
                    _count: number;
                })[];
                prospectsByStage: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.ProspectGroupByOutputType, "stage"[]> & {
                    _count: number;
                })[];
            };
        };
        error: null;
    }>;
}
