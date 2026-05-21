# Guía de Configuración - SMTP Email Integration

## ¿Qué se implementó?

Se agregó un servicio de Email completo a InmoGestión Pro que permite:

✅ **Envío de Recordatorios de Citas** - Automático al crear citas  
✅ **Notificaciones de Cambio de Etapa** - Cuando se actualiza un prospecto  
✅ **Alertas de Propiedades** - Notificar clientes sobre nuevas propiedades  
✅ **Plantillas HTML personalizadas** - Emails profesionales con branding  
✅ **Endpoints públicos** - Envíos manuales vía API  

---

## Configuración Rápida (Gmail)

### Paso 1: Habilitar "Contraseñas de Aplicación"

1. Ir a: https://myaccount.google.com/apppasswords
2. Seleccionar: **Mail** → **Windows (u otro dispositivo)**
3. Copiar la contraseña generada de 16 caracteres

### Paso 2: Actualizar .env

```bash
MAIL_HOST="smtp.gmail.com"
MAIL_PORT=587
MAIL_USER="tu-email@gmail.com"
MAIL_PASSWORD="abcd efgh ijkl mnop"  # Pegar la contraseña de 16 caracteres
MAIL_FROM="noreply@inmogestion.com"
MAIL_FROM_NAME="InmoGestión Pro"
```

### Paso 3: Reiniciar backend

```bash
cd backend
npm install  # Instala nodemailer
npm run start:dev
```

---

## Endpoints Disponibles

### 1. Enviar Email Personalizado
```
POST /email/send
Content-Type: application/json
Authorization: Bearer {token}

{
  "recipient": "cliente@email.com",
  "subject": "Tema del email",
  "htmlContent": "<h1>Contenido HTML</h1>"
}
```

### 2. Recordatorio de Cita (Manual)
```
POST /email/appointment-reminder
Authorization: Bearer {token}

{
  "clientEmail": "cliente@email.com",
  "clientName": "Juan Pérez",
  "appointmentDate": "2026-05-20T10:00:00Z",
  "propertyTitle": "Casa en Polanco"
}
```

### 3. Notificación de Prospecto (Manual)
```
POST /email/prospect-notification
Authorization: Bearer {token}

{
  "clientEmail": "cliente@email.com",
  "clientName": "Juan Pérez",
  "prospectStage": "NEGOCIACION",
  "notes": "Cliente muy interesado"
}
```

### 4. Alerta de Propiedad (Manual)
```
POST /email/property-alert
Authorization: Bearer {token}

{
  "clientEmail": "cliente@email.com",
  "clientName": "Juan Pérez",
  "propertyTitle": "Apartamento Roma",
  "propertyPrice": 250000,
  "propertyType": "APARTAMENTO"
}
```

---

## Flujos Automáticos

### Cuando se crea una cita:
```
1. Backend recibe POST /appointments
2. Cita se guarda en BD
3. Se obtiene email del cliente
4. Se envía automático con recordatorio
5. Respuesta incluye confirmación
```

### Cuando se actualiza prospecto (cambio de etapa):
```
1. Backend recibe PUT /prospects/:id con nuevo stage
2. Se actualiza prospecto en BD
3. Se detecta cambio de etapa
4. Se envía notificación al cliente
5. Registro en historial de interacciones
```

---

## Proveedores Alternativos

### SendGrid
```bash
npm install @sendgrid/mail
```

```javascript
SENDGRID_API_KEY="SG.xxxxx"
```

### AWS SES
```javascript
MAIL_HOST="email-smtp.{región}.amazonaws.com"
MAIL_PORT=587
MAIL_USER="usuario_smtp"
MAIL_PASSWORD="contraseña_smtp"
```

### Resend (Recomendado para startups)
```bash
npm install resend
```

---

## Testing

Puedes usar **Mailtrap** para testing sin enviar emails reales:

1. Registrarse en https://mailtrap.io
2. Copiar credenciales SMTP
3. Usar en .env
4. Todos los emails llegarán a Mailtrap inbox

---

## Logs y Debugging

El servicio registra:
- ✅ Emails enviados exitosamente
- ⚠️ Fallos de envío (credenciales inválidas, timeout, etc.)
- 📝 Detalles: destinatario, asunto, timestamp

Ver logs:
```bash
# En desarrollo
npm run start:dev  # Verás logs en console
```

---

## Seguridad

⚠️ **IMPORTANTE:**

- Nunca committees `.env` a Git
- `.env` está en `.gitignore`
- Use contraseñas de aplicación (no contraseña de Gmail)
- En producción, use Secret Manager (AWS Secrets, Azure KeyVault)
- Implementar rate limiting si ofreces endpoint público

---

## Siguientes Fases (Roadmap)

| Fase | Tarea | Prioridad |
|------|-------|-----------|
| 1 | ✅ SMTP/Email | ✅ COMPLETO |
| 2 | Twilio WhatsApp | P0 (Próxima) |
| 3 | Google Calendar | P1 |
| 4 | Notificaciones Push | P1 |
| 5 | PWA Offline | P2 |

---

## Troubleshooting

### "Error: Invalid login"
- Verificar credenciales en .env
- Para Gmail: ¿Generaste App Password?
- ¿La contraseña tiene espacios? Remover espacios.

### "Error: EHOSTUNREACH"
- Verificar internet
- Verificar puerto SMTP (587 para Gmail)
- ¿Firewall bloqueando puertos SMTP?

### "Email no se envía pero tampoco error"
- Verificar email del cliente no esté vacío
- Revisar logs del backend
- Probar endpoint manualmente

---

## Contacto y Soporte

Para problemas o sugerencias, reportar en:
- GitHub Issues
- Email: dev@inmogestion.com
