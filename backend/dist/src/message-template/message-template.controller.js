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
exports.MessageTemplateController = void 0;
const common_1 = require("@nestjs/common");
const message_template_service_1 = require("./message-template.service");
const message_template_dto_1 = require("./dto/message-template.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const current_user_decorator_1 = require("../auth/decorators/current-user.decorator");
let MessageTemplateController = class MessageTemplateController {
    messageTemplateService;
    constructor(messageTemplateService) {
        this.messageTemplateService = messageTemplateService;
    }
    create(user, createDto) {
        return this.messageTemplateService.create(user, createDto);
    }
    findAll(user, query) {
        return this.messageTemplateService.findAll(user, query);
    }
    getTemplatesByChannel(user, channel) {
        return this.messageTemplateService.getTemplatesByChannel(user, channel);
    }
    findOne(user, id) {
        return this.messageTemplateService.findOne(user, id);
    }
    interpolateTemplate(user, id, body) {
        return this.messageTemplateService.interpolateTemplate(user, id, body.variables);
    }
    update(user, id, updateDto) {
        return this.messageTemplateService.update(user, id, updateDto);
    }
    remove(user, id) {
        return this.messageTemplateService.remove(user, id);
    }
};
exports.MessageTemplateController = MessageTemplateController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, message_template_dto_1.CreateMessageTemplateDto]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('by-channel/:channel'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('channel')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "getTemplatesByChannel", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/interpolate'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "interpolateTemplate", null);
__decorate([
    (0, common_1.Put)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, message_template_dto_1.UpdateMessageTemplateDto]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('ADMIN'),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], MessageTemplateController.prototype, "remove", null);
exports.MessageTemplateController = MessageTemplateController = __decorate([
    (0, common_1.Controller)('message-templates'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [message_template_service_1.MessageTemplateService])
], MessageTemplateController);
//# sourceMappingURL=message-template.controller.js.map