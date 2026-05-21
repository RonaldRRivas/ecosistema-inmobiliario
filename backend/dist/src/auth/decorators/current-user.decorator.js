"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CurrentUser = void 0;
const common_1 = require("@nestjs/common");
exports.CurrentUser = (0, common_1.createParamDecorator)((data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const rawUser = request.user;
    if (!rawUser || typeof rawUser !== 'object') {
        throw new common_1.UnauthorizedException('Usuario no autenticado');
    }
    const candidate = rawUser;
    const id = typeof candidate.sub === 'string' ? candidate.sub : '';
    const email = typeof candidate.email === 'string' ? candidate.email : '';
    const role = typeof candidate.role === 'string' ? candidate.role : '';
    const tenantId = typeof candidate.tenantId === 'string' ? candidate.tenantId : '';
    if (!id || !email) {
        throw new common_1.UnauthorizedException('Usuario inválido en el contexto');
    }
    return {
        id,
        email,
        role,
        tenantId,
    };
});
//# sourceMappingURL=current-user.decorator.js.map