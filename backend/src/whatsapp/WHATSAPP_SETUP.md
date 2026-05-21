# Guía de Configuración - Twilio WhatsApp Integration

## ¿Qué se implementó?

Se agregó integración completa con Twilio para WhatsApp en InmoGestión Pro:

✅ **Envío de Recordatorios de Citas** - Automático al crear citas  
✅ **Notificaciones de Cambio de Etapa** - Cuando se actualiza un prospecto  
✅ **Alertas de Propiedades** - Notificar clientes sobre nuevas propiedades  
✅ **Recepción de Mensajes** - Webhook para mensajes entrantes  
✅ **Registro Automático** - Los chats se guardan como interacciones  
✅ **Formato E.164** - Validación de números internacionales  

---

## Setup Inicial - Twilio

### Paso 1: Crear Cuenta Twilio

1. Ir a: https://www.twilio.com/console
2. Registrarse (incluye $10 USD de prueba)
3. Completar verificación de teléfono

### Paso 2: Obtener Credenciales

En Twilio Console:

```
Account SID:   ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Auth Token:    your_auth_token_here
```

Guardar en `.env`:
```bash
TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
TWILIO_AUTH_TOKEN="your_auth_token_here"
```

### Paso 3: Configurar WhatsApp (Dos Opciones)

#### Opción A: WhatsApp Sandbox (Pruebas - Gratis)
1. Ir a: https://console.twilio.com/us/develop/sms/try-twilio-whatsapp
2. Seguir instrucciones
3. Número sandbox: `+14155552671` (ejemplo)

```bash
TWILIO_PHONE_NUMBER="+14155552671"
```

#### Opción B: Número WhatsApp Pagado (Producción)
1. En Twilio: "Buy a Number"
2. Seleccionar país, confirmar
3. Pagar ~$1/mes + uso
4. Solicitar verificación de negocio a WhatsApp

```bash
TWILIO_PHONE_NUMBER="+521234567890"  # Tu número
```

### Paso 4: Configurar Webhook

En Twilio Console → Messaging → Settings → Webhooks:

**Incoming Messages URL:**
```
https://tu-dominio.com/api/whatsapp/webhook
```

**Method:** POST

---

## Endpoints Disponibles

### 1. Enviar Mensaje Personalizado
```
POST /whatsapp/send
Content-Type: application/json
Authorization: Bearer {token}

{
  "toNumber": "+521234567890",
  "message": "Hola! ¿Cómo estás?"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Mensaje WhatsApp enviado",
  "data": {
    "messageSid": "SMxxxxxxxxxxxxxxxxxxxxxxxx"
  }
}
```

### 2. Recordatorio de Cita
```
POST /whatsapp/appointment-reminder
Authorization: Bearer {token}

{
  "clientPhone": "+521234567890",
  "clientName": "Juan",
  "appointmentDate": "2026-05-20T10:00:00Z",
  "propertyTitle": "Casa en Polanco"
}
```

### 3. Alerta de Propiedad
```
POST /whatsapp/property-alert
Authorization: Bearer {token}

{
  "clientPhone": "+521234567890",
  "clientName": "Juan",
  "propertyTitle": "Apartamento Roma",
  "propertyPrice": 250000,
  "propertyType": "APARTAMENTO"
}
```

### 4. Webhook (Sin Autenticación)
```
POST /whatsapp/webhook
Content-Type: application/x-www-form-urlencoded

(Twilio envía automáticamente)
```

---

## Flujos Automáticos

### Al Crear una Cita:
```
1. POST /appointments → Backend
2. Cita guardada en BD
3. Se envía automático por WhatsApp
4. Cliente recibe recordatorio
5. Interacción se registra
```

### Al Cambiar Etapa de Prospecto:
```
1. PUT /prospects/:id con nuevo stage
2. Se actualiza en BD
3. Se detecta cambio
4. Se envía notificación por WhatsApp
5. Cliente confirmó recepción
```

### Al Recibir Mensaje del Cliente:
```
1. Cliente responde en WhatsApp
2. Twilio webhook → Backend
3. Mensaje procesado
4. Se registra como Interaction en BD
5. Sistema puede enviar respuesta automática
```

---

## Formato de Números

**OBLIGATORIO:** Formato E.164

```
✅ Correcto:    +521234567890 (país + número sin espacios)
❌ Incorrecto:  +52 123 456 7890
❌ Incorrecto:  5551234567
❌ Incorrecto:  +1-555-123-4567
```

**Códigos por país:**
- México: +52
- Colombia: +57
- Argentina: +54
- España: +34
- USA: +1

---

## Testing en Desarrollo

### Opción 1: Usar Twilio Sandbox

Sin gastar dinero:
```
Número asignado por Twilio: +14155552671
```

### Opción 2: Usar número de prueba

Twilio proporciona números de prueba gratis:
- +15005550000 (éxito simulado)
- +15005550001 (error simulado)

### Opción 3: Test con Postman

```json
POST http://localhost:3001/api/whatsapp/send

{
  "toNumber": "+521234567890",
  "message": "Mensaje de prueba"
}
```

---

## Validación de Webhook

En producción, Twilio firma cada webhook. El servicio valida:

```typescript
// Twilio envía header: x-twilio-signature
const isValid = whatsappService.validateWebhookRequest(
  url,
  params,
  signature
);
```

En desarrollo, puedes desactivar temporalmente:
```typescript
// Ver comentario en whatsapp.controller.ts línea 70
```

---

## Costos

| Concepto | Costo |
|----------|-------|
| Número WhatsApp | ~$1 USD/mes |
| Mensaje entrante | $0.0075 USD |
| Mensaje saliente | $0.0088 USD |
| Sandbox | Gratis |
| Crédito inicial | $10 USD |

---

## Logging y Debugging

El servicio registra:
- ✅ Mensajes enviados (SID de Twilio)
- ⚠️ Errores de envío (credenciales, número inválido)
- 📥 Mensajes recibidos
- 📝 Webhooks procesados

```bash
# Ver logs
npm run start:dev 2>&1 | grep -i whatsapp
```

---

## Troubleshooting

### "Twilio not configured"
- ✅ Verificar TWILIO_ACCOUNT_SID en .env
- ✅ Verificar TWILIO_AUTH_TOKEN
- ✅ Verificar TWILIO_PHONE_NUMBER
- ✅ Reiniciar backend: `npm run start:dev`

### "Invalid phone number"
- ✅ Usar formato E.164: +52XXXXXXXXXX
- ✅ Remover espacios, guiones, paréntesis
- ✅ Verificar que sea número real

### "Invalid credentials"
- ✅ SID y Token son case-sensitive
- ✅ ¿Token expiró? Regenerar en Twilio Console
- ✅ ¿Cuenta activa? Verificar estado en Dashboard

### "Webhook no recibe mensajes"
- ✅ ¿URL pública? `http://localhost:3001` NO funciona
- ✅ Usar ngrok para exponer local: `ngrok http 3001`
- ✅ Actualizar URL en Twilio Console

---

## Integración Recomendada

Para máxima cobertura, combinar:

- **Email** (Fase 1) ✅ - Formal, histórico
- **WhatsApp** (Fase 2) ✅ - Instantáneo, personal
- **SMS** (Opcional) - Backup si WhatsApp falla
- **Google Calendar** (Fase 3) - Sincronización automática

---

## Siguientes Pasos

- [ ] Probar envío manual con Postman
- [ ] Crear cita y verificar WhatsApp automático
- [ ] Configurar webhook en Twilio
- [ ] Recibir mensajes del cliente
- [ ] Implementar respuestas automáticas

---

## Recursos

- Documentación Twilio: https://www.twilio.com/docs/whatsapp
- Console: https://console.twilio.com
- SDKs: https://www.twilio.com/docs/libraries
- Precios: https://www.twilio.com/whatsapp/pricing
