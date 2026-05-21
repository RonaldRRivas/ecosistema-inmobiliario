import { PrismaService } from '../prisma/prisma.service';
import { CreatePropertyInterestDto, UpdatePropertyInterestDto } from './dto/property-interest.dto';
export declare class PropertyInterestService {
    private prisma;
    constructor(prisma: PrismaService);
    addInterest(userId: string, clientId: string, dto: CreatePropertyInterestDto): Promise<{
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
            };
        } & {
            id: string;
            createdAt: Date;
            notes: string | null;
            clientId: string;
            propertyId: string;
            rating: number | null;
        };
        error: null;
    }>;
    getClientInterests(userId: string, clientId: string, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            interests: ({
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
                };
            } & {
                id: string;
                createdAt: Date;
                notes: string | null;
                clientId: string;
                propertyId: string;
                rating: number | null;
            })[];
            total: number;
        };
        error: null;
    }>;
    getPropertyInterests(userId: string, propertyId: string, query?: any): Promise<{
        success: boolean;
        message: string;
        data: {
            interests: ({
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
                };
            } & {
                id: string;
                createdAt: Date;
                notes: string | null;
                clientId: string;
                propertyId: string;
                rating: number | null;
            })[];
            total: number;
        };
        error: null;
    }>;
    updateInterest(userId: string, clientId: string, propertyId: string, dto: UpdatePropertyInterestDto): Promise<{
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
            };
        } & {
            id: string;
            createdAt: Date;
            notes: string | null;
            clientId: string;
            propertyId: string;
            rating: number | null;
        };
        error: null;
    }>;
    removeInterest(userId: string, clientId: string, propertyId: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
    getTopPropertiesByInterest(userId: string, limit?: number): Promise<{
        success: boolean;
        message: string;
        data: ({
            _count: {
                interests: number;
            };
        } & {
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
        })[];
        error: null;
    }>;
}
