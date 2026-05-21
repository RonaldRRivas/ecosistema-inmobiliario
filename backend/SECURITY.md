# 🔒 Guía de Seguridad - InmoGestión Pro

## Resumen de Mejoras Implementadas

### ✅ Protecciones Activas

#### 1. **Headers de Seguridad HTTP (Helmet)**
- **Content Security Policy (CSP):** Previene XSS
- **HSTS:** Fuerza HTTPS en producción
- **X-Frame-Options:** Previene clickjacking
- **X-Content-Type-Options:** Previene MIME sniffing
- **X-XSS-Protection:** Protección adicional contra XSS

#### 2. **Rate Limiting Multi-Nivel**
- **Global:** 10 req/seg, 100 req/min, 500 req/15min
- **Login:** 5 intentos por minuto
- **Register:** 3 registros por minuto
- **Refresh Token:** 10 renovaciones por minuto

#### 3. **Protección contra Fuerza Bruta**
- **Bloqueo de cuenta:** 5 intentos fallidos
- **Duración del bloqueo:** 15 minutos
- **Logging de intentos:** Auditoría completa

#### 4. **Validaciones Mejoradas**
- **Contraseñas:** Mínimo 8 caracteres, mayúsculas, minúsculas, números y símbolos
- **Emails:** Validación estricta con límite de 255 caracteres
- **Nombres:** Solo letras, 2-100 caracteres
- **Teléfonos:** Formato internacional E.164

#### 5. **Protección contra Timing Attacks**
- **Comparación constante:** Previene enumeración de usuarios
- **Hash dummy:** Siempre se ejecuta bcrypt incluso si el usuario no existe

#### 6. **JWT Mejorado**
- **Validación en cada request:** Verifica usuario y tenant activos
- **Payload completo:** sub, email, role, tenantId
- **Expiración corta:** 15 minutos (access token)
- **Refresh token:** 7 días con renovación segura

#### 7. **CORS Estricto**
- **Whitelist de orígenes:** Solo dominios permitidos
- **Bloqueo de wildcard en producción:** No se permite "*"
- **Credentials habilitados:** Soporte para cookies seguras
- **Headers controlados:** Solo los necesarios

#### 8. **Logging de Seguridad**
- **Eventos auditados:**
  - Registros exitosos/fallidos
  - Logins exitosos/fallidos
  - Intentos de bloqueo de cuenta
  - Renovación de tokens
  - Accesos no autorizados

#### 9. **Sanitización de Datos**
- **Whitelist:** Solo campos permitidos en DTOs
- **Transform:** Conversión automática de tipos
- **Trim y lowercase:** Normalización de emails
- **Rechazo de campos extra:** forbidNonWhitelisted

---

## 🚨 Configuración de Producción

### Variables de Entorno Críticas

```bash
# JWT - OBLIGATORIO cambiar en producción
JWT_SECRET="[generar-con-openssl-rand-base64-32]"
JWT_REFRESH_SECRET="[generar-con-openssl-rand-base64-32]"

# CORS - Especificar dominios exactos
FRONTEND_URL="https://app.inmogestion.com,https://www.inmogestion.com"

# Node Environment
NODE_ENV="production"

# Database - Usar PostgreSQL/MySQL
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

### Generar Secretos Seguros

```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

---

## 🛡️ Checklist de Seguridad Pre-Producción

### Configuración
- [ ] Cambiar JWT_SECRET y JWT_REFRESH_SECRET
- [ ] Configurar CORS con dominios específicos
- [ ] Migrar a PostgreSQL/MySQL (no SQLite)
- [ ] Habilitar HTTPS (certificado SSL/TLS)
- [ ] Configurar firewall y security groups

### Aplicación
- [ ] Deshabilitar mensajes de error detallados
- [ ] Configurar logging centralizado
- [ ] Implementar monitoreo de seguridad
- [ ] Configurar backups automáticos
- [ ] Revisar permisos de archivos

### Infraestructura
- [ ] Usar variables de entorno (no hardcodear)
- [ ] Implementar secrets manager
- [ ] Configurar WAF (Web Application Firewall)
- [ ] Habilitar DDoS protection
- [ ] Configurar alertas de seguridad

---

## 🔍 Monitoreo y Auditoría

### Eventos a Monitorear

1. **Intentos de login fallidos** (>3 en 5 minutos)
2. **Bloqueos de cuenta** (múltiples intentos)
3. **Tokens inválidos** (posible ataque)
4. **Rate limit excedido** (posible bot)
5. **Errores de CORS** (origen no autorizado)

### Logs Críticos

```typescript
// Ejemplos de logs implementados
this.logger.warn(`Failed login attempt for: ${email}`);
this.logger.log(`Successful login: ${user.id}`);
this.logger.error(`Login error for ${email}: ${error.message}`);
```

---

## 🚫 Vulnerabilidades Mitigadas

| Vulnerabilidad | Mitigación |
|----------------|------------|
| **SQL Injection** | Prisma ORM con queries parametrizadas |
| **XSS** | Helmet CSP + Validación de inputs |
| **CSRF** | SameSite cookies + CORS estricto |
| **Brute Force** | Rate limiting + Account lockout |
| **Timing Attacks** | Comparación constante en login |
| **User Enumeration** | Mensajes genéricos de error |
| **JWT Hijacking** | Expiración corta + Validación activa |
| **DoS** | Rate limiting multi-nivel |
| **Clickjacking** | X-Frame-Options: DENY |
| **MIME Sniffing** | X-Content-Type-Options: nosniff |

---

## 📚 Recursos Adicionales

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [NestJS Security](https://docs.nestjs.com/security/helmet)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [NIST Password Guidelines](https://pages.nist.gov/800-63-3/)

---

## 🔄 Próximas Mejoras Recomendadas

1. **2FA/MFA** - Autenticación de dos factores
2. **Refresh Token en DB** - Revocación granular
3. **IP Whitelisting** - Para endpoints administrativos
4. **Audit Trail** - Tabla de auditoría completa
5. **Encryption at Rest** - Datos sensibles encriptados
6. **Security Headers adicionales** - Permissions-Policy, etc.
7. **Penetration Testing** - Auditoría externa
8. **SIEM Integration** - Monitoreo centralizado

---

**Última actualización:** Mayo 2026  
**Versión:** 1.0.0
