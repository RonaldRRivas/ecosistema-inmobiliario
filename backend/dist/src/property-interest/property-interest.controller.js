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
exports.PropertyInterestController = void 0;
const common_1 = require("@nestjs/common");
const property_interest_service_1 = require("./property-interest.service");
const property_interest_dto_1 = require("./dto/property-interest.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let PropertyInterestController = class PropertyInterestController {
    propertyInterestService;
    constructor(propertyInterestService) {
        this.propertyInterestService = propertyInterestService;
    }
    addInterest(req, clientId, createDto) {
        return this.propertyInterestService.addInterest(req.user.id, clientId, createDto);
    }
    getClientInterests(req, clientId, query) {
        return this.propertyInterestService.getClientInterests(req.user.id, clientId, query);
    }
    getPropertyInterests(req, propertyId, query) {
        return this.propertyInterestService.getPropertyInterests(req.user.id, propertyId, query);
    }
    getTopPropertiesByInterest(req, limit) {
        return this.propertyInterestService.getTopPropertiesByInterest(req.user.id, limit ? parseInt(limit) : 10);
    }
    updateInterest(req, clientId, propertyId, updateDto) {
        return this.propertyInterestService.updateInterest(req.user.id, clientId, propertyId, updateDto);
    }
    removeInterest(req, clientId, propertyId) {
        return this.propertyInterestService.removeInterest(req.user.id, clientId, propertyId);
    }
};
exports.PropertyInterestController = PropertyInterestController;
__decorate([
    (0, common_1.Post)('client/:clientId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('clientId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, property_interest_dto_1.CreatePropertyInterestDto]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "addInterest", null);
__decorate([
    (0, common_1.Get)('client/:clientId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('clientId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "getClientInterests", null);
__decorate([
    (0, common_1.Get)('property/:propertyId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('propertyId')),
    __param(2, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "getPropertyInterests", null);
__decorate([
    (0, common_1.Get)('top-by-interest'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "getTopPropertiesByInterest", null);
__decorate([
    (0, common_1.Put)('client/:clientId/property/:propertyId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('clientId')),
    __param(2, (0, common_1.Param)('propertyId')),
    __param(3, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, property_interest_dto_1.UpdatePropertyInterestDto]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "updateInterest", null);
__decorate([
    (0, common_1.Delete)('client/:clientId/property/:propertyId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('clientId')),
    __param(2, (0, common_1.Param)('propertyId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], PropertyInterestController.prototype, "removeInterest", null);
exports.PropertyInterestController = PropertyInterestController = __decorate([
    (0, common_1.Controller)('property-interests'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [property_interest_service_1.PropertyInterestService])
], PropertyInterestController);
//# sourceMappingURL=property-interest.controller.js.map