"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GoogleCalendarController = void 0;
const common_1 = require("@nestjs/common");
const google_calendar_service_1 = require("./google-calendar.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
let GoogleCalendarController = class GoogleCalendarController {
    googleCalendarService;
    constructor(googleCalendarService) {
        this.googleCalendarService = googleCalendarService;
    }
    getAuthUrl(user, redirectUri) {
        if (!redirectUri) {
            return {
                success: false,
                message: 'redirectUri es requerido',
                data: null,
                error: 'redirectUri_required',
            };
        }
        const authUrl = this.googleCalendarService.getOAuthUrl(user.id, redirectUri);
        return {
            success: true,
            message: 'URL de autorización generada',
            data: { authUrl },
            error: null,
        };
    }
    async exchangeCode(user, code, redirectUri) {
        if (!code || !redirectUri) {
            return {
                success: false,
                message: 'code y redirectUri son requeridos',
                data: null,
                error: 'missing_parameters',
            };
        }
        return this.googleCalendarService.exchangeCodeForToken(code, user.id, redirectUri);
    }
    async getIntegration(user) {
        return this.googleCalendarService.getIntegration(user.id);
    }
    async syncFromGoogle(user) {
        return this.googleCalendarService.syncFromGoogleCalendar(user.id);
    }
    async disconnect(user) {
        return this.googleCalendarService.disconnect(user.id);
    }
};
exports.GoogleCalendarController = GoogleCalendarController;
__decorate([
    (0, common_1.Get)('auth-url'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('redirectUri')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], GoogleCalendarController.prototype, "getAuthUrl", null);
__decorate([
    (0, common_1.Post)('exchange-code'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('code')),
    __param(2, (0, common_1.Query)('redirectUri')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], GoogleCalendarController.prototype, "exchangeCode", null);
__decorate([
    (0, common_1.Get)('integration'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GoogleCalendarController.prototype, "getIntegration", null);
__decorate([
    (0, common_1.Post)('sync'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GoogleCalendarController.prototype, "syncFromGoogle", null);
__decorate([
    (0, common_1.Delete)('disconnect'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], GoogleCalendarController.prototype, "disconnect", null);
exports.GoogleCalendarController = GoogleCalendarController = __decorate([
    (0, common_1.Controller)('google-calendar'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [google_calendar_service_1.GoogleCalendarService])
], GoogleCalendarController);
//# sourceMappingURL=google-calendar.controller.js.map