import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly MAX_LOGIN_ATTEMPTS = 5;
  private readonly LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
  private loginAttempts = new Map<
    string,
    { count: number; lastAttempt: number }
  >();

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    try {
      // Check if user exists
      const existingUser = await this.prisma.user.findUnique({
        where: { email: dto.email.toLowerCase().trim() },
      });

      if (existingUser) {
        this.logger.warn(
          `Registration attempt with existing email: ${dto.email}`,
        );
        throw new ConflictException('El email ya está registrado');
      }

      // Determine Tenant and Role
      let tenantId = dto.tenantId || dto.inviteCode;
      let role = 'ASESOR';

      if (dto.tenantName) {
        // Create new tenant and set role as ADMIN
        const newTenant = await this.prisma.tenant.create({
          data: { name: dto.tenantName },
        });
        tenantId = newTenant.id;
        role = 'ADMIN';
        this.logger.log(`New tenant created: ${newTenant.id}`);
      } else if (tenantId) {
        // Verify existing tenant
        const existingTenant = await this.prisma.tenant.findUnique({
          where: { id: tenantId },
        });
        if (!existingTenant) {
          throw new ConflictException('La inmobiliaria especificada no existe');
        }
      } else {
        // Fallback to default tenant (compatibility)
        const defaultTenant = await this.prisma.tenant.findFirst();
        if (!defaultTenant) {
          throw new ConflictException(
            'No hay inmobiliarias registradas en el sistema para asociar',
          );
        }
        tenantId = defaultTenant.id;
      }

      // Hash password with salt rounds 12 (secure)
      const hashedPassword = await bcrypt.hash(dto.password, 12);

      // Create user
      const { tenantName, inviteCode, tenantId: _, ...userData } = dto;
      const user = await this.prisma.user.create({
        data: {
          ...userData,
          email: dto.email.toLowerCase().trim(),
          password: hashedPassword,
          role,
          tenantId,
        },
        include: {
          tenant: true,
        },
      });

      this.logger.log(`New user registered: ${user.id} (${user.email})`);

      // Generate tokens
      const tokens = await this.generateTokens(
        user.id,
        user.email,
        user.role,
        user.tenantId,
      );

      return {
        success: true,
        message: 'Usuario registrado exitosamente',
        data: {
          user: this.sanitizeUser(user),
          ...tokens,
        },
        error: null,
      };
    } catch (error) {
      this.logger.error(`Registration error: ${error.message}`);
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();

    // Check for account lockout
    const lockoutInfo = this.loginAttempts.get(email);
    if (lockoutInfo && lockoutInfo.count >= this.MAX_LOGIN_ATTEMPTS) {
      const timeSinceLastAttempt = Date.now() - lockoutInfo.lastAttempt;
      if (timeSinceLastAttempt < this.LOCKOUT_DURATION) {
        const remainingTime = Math.ceil(
          (this.LOCKOUT_DURATION - timeSinceLastAttempt) / 60000,
        );
        this.logger.warn(`Account locked: ${email}`);
        throw new UnauthorizedException(
          `Cuenta bloqueada por múltiples intentos fallidos. Intenta de nuevo en ${remainingTime} minutos.`,
        );
      } else {
        // Reset after lockout duration
        this.loginAttempts.delete(email);
      }
    }

    try {
      // Find user
      const user = await this.prisma.user.findUnique({
        where: { email },
        include: {
          tenant: true,
        },
      });

      // Constant-time comparison to prevent timing attacks
      const userExists = !!user;
      const isActive = user?.isActive ?? false;

      // Always hash to prevent timing attacks even if user doesn't exist
      const passwordToCompare =
        user?.password ?? (await bcrypt.hash('dummy', 12));
      const isPasswordValid = await bcrypt.compare(
        dto.password,
        passwordToCompare,
      );

      if (!userExists || !isActive || !isPasswordValid) {
        // Track failed login attempts
        const attempts = this.loginAttempts.get(email) || {
          count: 0,
          lastAttempt: 0,
        };
        attempts.count++;
        attempts.lastAttempt = Date.now();
        this.loginAttempts.set(email, attempts);

        this.logger.warn(
          `Failed login attempt for: ${email} (${attempts.count}/${this.MAX_LOGIN_ATTEMPTS})`,
        );

        // Generic error message to prevent user enumeration
        throw new UnauthorizedException('Credenciales inválidas');
      }

      // Successful login - reset attempts
      this.loginAttempts.delete(email);
      this.logger.log(`Successful login: ${user.id} (${user.email})`);

      // Generate tokens
      const tokens = await this.generateTokens(
        user.id,
        user.email,
        user.role,
        user.tenantId,
      );

      return {
        success: true,
        message: 'Inicio de sesión exitoso',
        data: {
          user: this.sanitizeUser(user),
          ...tokens,
        },
        error: null,
      };
    } catch (error) {
      this.logger.error(`Login error for ${email}: ${error.message}`);
      throw error;
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          tenant: true,
        },
      });

      if (!user || !user.isActive) {
        this.logger.warn(
          `Invalid refresh token attempt for user: ${payload.sub}`,
        );
        throw new UnauthorizedException('Token inválido');
      }

      const tokens = await this.generateTokens(
        user.id,
        user.email,
        user.role,
        user.tenantId,
      );

      this.logger.log(`Token refreshed for user: ${user.id}`);

      return {
        success: true,
        message: 'Token renovado exitosamente',
        data: tokens,
        error: null,
      };
    } catch (error) {
      this.logger.error(`Refresh token error: ${error.message}`);
      throw new UnauthorizedException('Token de refresco inválido o expirado');
    }
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        tenant: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado');
    }

    return {
      success: true,
      message: 'Perfil obtenido',
      data: this.sanitizeUser(user),
      error: null,
    };
  }

  private async generateTokens(
    userId: string,
    email: string,
    role: string,
    tenantId: string,
  ) {
    const payload = { sub: userId, email, role, tenantId };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRATION') || '15m',
      }),
      this.jwtService.signAsync(payload, {
        secret: this.configService.get('JWT_REFRESH_SECRET'),
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRATION') || '7d',
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private sanitizeUser(user: any) {
    const { password, ...sanitized } = user;
    return sanitized;
  }
}
