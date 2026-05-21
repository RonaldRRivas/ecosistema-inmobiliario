# 📋 Guía de Desarrollo - InmoGestión Pro

## ✅ Estado del Proyecto (Actualizado)

### ✨ Compilación
- ✅ **Frontend (Next.js 16):** Compilando sin errores
- ✅ **Backend (NestJS 11):** Compilando sin errores
- ✅ **Tailwind CSS v4:** Sincronizado correctamente
- ✅ **Metadata:** Migrado a `generateViewport` (Next.js 16)
- ✅ **Seguridad:** Mejoras implementadas (ver SECURITY.md)

### 🎯 Configuración Completada
1. ✅ `.env.local` files creados (backend y frontend)
2. ✅ `.env.example` creados para documentación
3. ✅ Variables CSS de Tailwind sincronizadas
4. ✅ Componentes UI reutilizables (Card, Button, Input)
5. ✅ Warnings de metadata resueltos
6. ✅ **Seguridad reforzada** (Helmet, Rate Limiting, Validaciones)

---

## 🔒 Mejoras de Seguridad Implementadas

### Protecciones Activas
- ✅ **Helmet:** Headers HTTP seguros (CSP, HSTS, X-Frame-Options)
- ✅ **Rate Limiting:** Multi-nivel (global + por endpoint)
- ✅ **Brute Force Protection:** Bloqueo de cuenta tras 5 intentos
- ✅ **Password Policy:** Mínimo 8 caracteres con complejidad
- ✅ **Timing Attack Prevention:** Comparación constante en login
- ✅ **JWT Validation:** Verificación activa de usuario y tenant
- ✅ **CORS Estricto:** Whitelist de orígenes
- ✅ **Input Sanitization:** Validación y limpieza de datos
- ✅ **Security Logging:** Auditoría de eventos críticos
- ✅ **Dependency Updates:** Vulnerabilidades corregidas

Ver detalles completos en `backend/SECURITY.md`

---

## 🚀 Uso Rápido

### Backend

```bash
# Instalar dependencias
cd backend && npm install

# Configurar base de datos
npx prisma migrate dev --name init

# Seed datos demo
npm run seed

# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

### Frontend

```bash
# Instalar dependencias
cd frontend && npm install

# Desarrollo
npm run dev

# Build
npm run build

# Producción
npm start
```

### Pruebas de Seguridad

```bash
# Usar el archivo test-security.http con REST Client extension
# O usar curl/Postman para probar:
# - Rate limiting
# - Validaciones de password
# - Protección contra brute force
# - JWT validation
```

---

## 📊 Arquitectura (CAAS - Confirmed)

### Backend (NestJS)
```
src/
├── auth/              → Autenticación JWT + Seguridad
├── users/             → Gestión de usuarios
├── clients/           → CRM de clientes
├── properties/        → Catálogo inmobiliario
├── appointments/      → Agendar citas
├── prospects/         → Pipeline de ventas
├── dashboard/         → KPIs y resumen
├── interactions/      → Registro de actividades
└── prisma/            → ORM
```

### Frontend (Next.js)
```
src/
├── app/
│   ├── (auth)/        → Login/Register
│   ├── (dashboard)/   → Rutas protegidas
│   └── globals.css    → Tailwind v4
├── components/
│   ├── ui/            → Componentes reutilizables
│   ├── Sidebar.tsx    → Navegación desktop
│   └── BottomNav.tsx  → Navegación móvil
├── store/             → Zustand (auth.store)
└── lib/               → API client (axios)
```

---

## 🎨 Diseño & Tema

### Colores Principales
- **Primary:** Amber (#FDE68A)
- **Secondary:** Blue (#3B82F6)
- **Background:** Dark (#0A0A0A)
- **Foreground:** Light (#E2E8F0)

### Utilidades CSS
- `.glass-card` → Efecto glassmorphism
- `.text-gradient` → Gradiente de texto
- `.glow-effect` → Brillo resplandeciente

### Responsive
- Mobile-first design
- Bottom nav en móvil
- Sidebar collapsible en desktop

---

## 🔐 Seguridad (Implementado)

✅ JWT con roles (ADMIN, ASESOR, SUPERVISOR)  
✅ CORS habilitado y estricto  
✅ Validación global mejorada  
✅ Protección de rutas  
✅ Sanitización de entrada  
✅ Rate limiting activo (multi-nivel)  
✅ Helmet (headers de seguridad)  
✅ Brute force protection  
✅ Password policy estricta  
✅ Timing attack prevention  
✅ Security logging  

**Próximas mejoras:**
- [ ] 2FA/MFA
- [ ] Refresh token en DB
- [ ] IP Whitelisting
- [ ] Audit trail completo

---

## 📝 Próximos Pasos

### P0 - Crítico
1. [ ] Ejecutar `npm run seed` para datos demo
2. [ ] Probar flujo de login/registro
3. [ ] Validar conexión API backend
4. [ ] **Cambiar JWT secrets en producción**

### P1 - Importante
4. [ ] Implementar 2FA
5. [ ] Crear dashboards con datos reales
6. [ ] Agregar error boundaries
7. [ ] Migrar a PostgreSQL

### P2 - Mejora
7. [ ] Testing (Jest + Cypress)
8. [ ] PWA (Progressive Web App)
9. [ ] Optimización de imágenes
10. [ ] Implementar caché

---

## 🛠️ Stack Tecnológico

| Capa | Tecnología | Versión |
|------|-----------|---------|
| **Frontend** | Next.js | 16.2.6 |
| | React | 19.2.4 |
| | TypeScript | 5.x |
| | Tailwind CSS | 4.x |
| **Estado** | Zustand | 5.0.13 |
| **API Client** | Axios | 1.16.1 |
| **Animaciones** | Framer Motion | 12.38.0 |
| **Backend** | NestJS | 11.0.1 |
| **ORM** | Prisma | 5.22.0 |
| **Auth** | JWT | 11.0.2 |
| **Security** | Helmet | Latest |
| **Database** | SQLite | (dev) |

---

## 📞 Soporte

Para consultas sobre:
- **Arquitectura:** Revisar `claude.md` en raíz del proyecto
- **Seguridad:** Revisar `backend/SECURITY.md`
- **Testing:** Usar `backend/test-security.http`
