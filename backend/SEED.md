# 🌱 Seed - Datos Demo

## ✅ Estado: Ejecutado Exitosamente

El seed cargó exitosamente **datos de demostración** en la base de datos SQLite.

---

## 📊 Datos Cargados

### 👥 Usuarios (2)
| Email | Rol | Contraseña | Nombre |
|-------|-----|-----------|--------|
| `demo@inmogestion.com` | ASESOR | `demo123456` | Carlos Mendoza |
| `admin@inmogestion.com` | ADMIN | `demo123456` | Ana García |

### 👨‍💼 Clientes (5)
- **Roberto Hernández** - Busca casa para familia de 5
- **María López** - Interesada en departamentos en zona centro
- **Luis Torres** - Inversionista, busca locales comerciales
- **Sofía Ramírez** - Primer compra, necesita asesoría
- **Alejandro Morales** - Busca terreno para construir

### 🏢 Propiedades (5)
1. **Casa Residencial en Polanco** - $8,500,000 MXN (DISPONIBLE)
   - 350 m² | 4 recámaras | 3 baños | Alberca + Jardín

2. **Departamento Moderno en Condesa** - $25,000 MXN/mes (DISPONIBLE)
   - 120 m² | 2 recámaras | 2 baños | Pet friendly

3. **Terreno en Santa Fe** - $12,000,000 MXN (DISPONIBLE)
   - 800 m² | Desarrollo residencial/comercial

4. **Local Comercial en Roma Norte** - $45,000 MXN/mes (DISPONIBLE)
   - 80 m² | En esquina | Alto flujo peatonal

5. **Penthouse en Reforma** - $15,000,000 MXN (RESERVADA)
   - 280 m² | 3 recámaras | 4 baños | Vista panorámica

### 📅 Citas (4)
- Cita de seguimiento con clientes
- Visitas a propiedades programadas
- Reuniones de asesoría

### 🔄 Prospectos (4)
- Estado: VISITA, INTERESADO, etc.
- Scores entre 60-85
- Presupuestos variados según cliente

### 💬 Interacciones (6)
- Llamadas
- Mensajes
- Reuniones programadas
- Notas de seguimiento

---

## 🎯 Cómo Usar

### 1. Acceder a la Aplicación
```
URL: http://localhost:3000
Email: demo@inmogestion.com
Password: demo123456
```

### 2. Ver Dashboard
- KPIs con datos reales (5 propiedades, 5 clientes)
- Citas próximas
- Actividades recientes
- Pipeline de prospectos

### 3. Explorar Módulos
- **Propiedades:** 5 inmuebles de demostración
- **Clientes:** 5 clientes con datos de contacto
- **Agenda:** Citas programadas
- **Prospectos:** Pipeline de ventas

---

## 🔄 Re-ejecutar Seed (Limpiar datos)

```bash
cd backend

# Resetear la base de datos completa
npx prisma migrate reset

# Volver a cargar el seed
npm run seed
```

---

## 📝 Notas

- Los datos son **ficticios y solo de demostración**
- El seed es **idempotente** (usa `upsert` para no duplicar)
- Base de datos: SQLite local (`dev.db`)
- Para producción, migrar a PostgreSQL

---

## 🚀 Siguiente Fase

1. ✅ Datos de demo cargados
2. → Probar flujo de login
3. → Validar KPIs en dashboard
4. → Crear más datos según sea necesario
