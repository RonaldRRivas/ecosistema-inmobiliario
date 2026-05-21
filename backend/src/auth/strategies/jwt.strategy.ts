import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'secret',
      passReqToCallback: false,
    });
  }

  async validate(payload: unknown) {
    // Tipo seguro para el payload
    const p = payload as Partial<Record<string, unknown>>;
    const sub = typeof p.sub === 'string' ? p.sub : undefined;
    const email = typeof p.email === 'string' ? p.email : undefined;
    const role = typeof p.role === 'string' ? p.role : undefined;
    const tenantId = typeof p.tenantId === 'string' ? p.tenantId : undefined;

    if (!sub || !email || !role || !tenantId) {
      throw new UnauthorizedException('Token inválido');
    }

    // Verify user still exists and is active
    const user = await this.prisma.user.findUnique({
      where: { id: sub },
      select: {
        id: true,
        email: true,
        role: true,
        tenantId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Usuario no autorizado');
    }

    // Verify tenant is still active
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: user.tenantId },
      select: { isActive: true },
    });

    if (!tenant || !tenant.isActive) {
      throw new UnauthorizedException('Inmobiliaria no activa');
    }

    return {
      sub: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
    };
  }
}
