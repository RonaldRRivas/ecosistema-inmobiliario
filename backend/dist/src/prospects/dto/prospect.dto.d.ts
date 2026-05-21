export declare class CreateProspectDto {
    clientId: string;
    stage?: string;
    budget?: number;
    propertyType?: string;
    desiredArea?: string;
    notes?: string;
    priority?: string;
}
export declare class UpdateProspectDto {
    stage?: string;
    score?: number;
    budget?: number;
    propertyType?: string;
    desiredArea?: string;
    notes?: string;
    priority?: string;
}
