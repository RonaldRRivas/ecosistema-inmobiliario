export declare class AppController {
    getApiInfo(): {
        success: boolean;
        message: string;
        version: string;
        timestamp: string;
        endpoints: {
            auth: string;
            users: string;
            clients: string;
            properties: string;
            appointments: string;
            prospects: string;
            dashboard: string;
            interactions: string;
        };
        documentation: string;
    };
}
