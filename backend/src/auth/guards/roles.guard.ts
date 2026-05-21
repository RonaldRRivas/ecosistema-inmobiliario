import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) {
      return true;
    }

    const req = context.switchToHttp().getRequest();
    const rawUser = (req as { user?: unknown }).user;

    if (!rawUser || typeof rawUser !== 'object') {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción',
      );
    }

    const candidate = rawUser as Partial<Record<string, unknown>>;
    const role =
      typeof candidate.role === 'string' ? candidate.role : undefined;

    if (!role || !requiredRoles.includes(role)) {
      throw new ForbiddenException(
        'No tienes permisos para realizar esta acción',
      );
    }

    return true;
  }
}
