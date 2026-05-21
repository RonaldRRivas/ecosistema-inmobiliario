export declare class CreatePropertyDto {
    title: string;
    description?: string;
    type: string;
    operation: string;
    status?: string;
    price: number;
    currency?: string;
    area?: number;
    bedrooms?: number;
    bathrooms?: number;
    parkingSpaces?: number;
    address: string;
    city: string;
    state: string;
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    features?: string[];
    images?: string[];
    isPublished?: boolean;
}
export declare class UpdatePropertyDto {
    title?: string;
    description?: string;
    type?: string;
    operation?: string;
    status?: string;
    price?: number;
    currency?: string;
    area?: number;
    bedrooms?: number;
    bathrooms?: number;
    parkingSpaces?: number;
    address?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    latitude?: number;
    longitude?: number;
    features?: string[];
    images?: string[];
    isPublished?: boolean;
}
