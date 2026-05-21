export declare class CreateAppointmentDto {
    title: string;
    description?: string;
    type: string;
    status?: string;
    startDate: string;
    endDate: string;
    location?: string;
    clientId: string;
    propertyId?: string;
}
export declare class UpdateAppointmentDto {
    title?: string;
    description?: string;
    type?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    location?: string;
    clientId?: string;
    propertyId?: string;
}
