import {
  createParamDecorator,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';

export interface UserContext {
  id: string;
  email: string;
  role: string;
  tenantId: string;
}

export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): UserContext => {
    const request = ctx.switchToHttp().getRequest();
    const rawUser = (request as { user?: unknown }).user;

    if (!rawUser || typeof rawUser !== 'object') {
      throw new UnauthorizedException('Usuario no autenticado');
    }

    const candidate = rawUser as Partial<Record<string, unknown>>;

    const id = typeof candidate.sub === 'string' ? candidate.sub : '';
    const email = typeof candidate.email === 'string' ? candidate.email : '';
    const role = typeof candidate.role === 'string' ? candidate.role : '';
    const tenantId =
      typeof candidate.tenantId === 'string' ? candidate.tenantId : '';

    if (!id || !email) {
      throw new UnauthorizedException('Usuario inválido en el contexto');
    }

    return {
      id,
      email,
      role,
      tenantId,
    };
  },
);
