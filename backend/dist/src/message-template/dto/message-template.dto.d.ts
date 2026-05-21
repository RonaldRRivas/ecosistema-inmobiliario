export declare class CreateMessageTemplateDto {
    name: string;
    channel: string;
    subject?: string;
    body: string;
    variables?: string[];
}
export declare class UpdateMessageTemplateDto {
    name?: string;
    channel?: string;
    subject?: string;
    body?: string;
    variables?: string[];
}
