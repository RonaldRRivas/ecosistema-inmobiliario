import { PropertyInterestService } from './property-interest.service';
import { CreatePropertyInterestDto, UpdatePropertyInterestDto } from './dto/property-interest.dto';
export declare class PropertyInterestController {
    private readonly propertyInterestService;
    constructor(propertyInterestService: PropertyInterestService);
    addInterest(req: any, clientId: string, createDto: CreatePropertyInterestDto): Promise<{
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
    getClientInterests(req: any, clientId: string, query: any): Promise<{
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
    getPropertyInterests(req: any, propertyId: string, query: any): Promise<{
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
    getTopPropertiesByInterest(req: any, limit?: string): Promise<{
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
    updateInterest(req: any, clientId: string, propertyId: string, updateDto: UpdatePropertyInterestDto): Promise<{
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
    removeInterest(req: any, clientId: string, propertyId: string): Promise<{
        success: boolean;
        message: string;
        data: null;
        error: null;
    }>;
}
