"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = __importStar(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding database with Multi-Tenant schema...');
    const tenantName = 'InmoGestión Demo';
    const tenant = await prisma.tenant.upsert({
        where: { subdomain: 'demo' },
        update: {},
        create: {
            name: tenantName,
            subdomain: 'demo',
            logoUrl: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=100&auto=format&fit=crop&q=60',
        },
    });
    console.log(`🏢 Tenant "${tenantName}" created with ID: ${tenant.id}`);
    const hashedPassword = await bcrypt.hash('demo123456', 12);
    const user = await prisma.user.upsert({
        where: { email: 'demo@inmogestion.com' },
        update: {
            tenantId: tenant.id,
        },
        create: {
            email: 'demo@inmogestion.com',
            password: hashedPassword,
            firstName: 'Carlos',
            lastName: 'Mendoza',
            phone: '+593 99 123 4567',
            role: 'ASESOR',
            tenantId: tenant.id,
        },
    });
    const admin = await prisma.user.upsert({
        where: { email: 'admin@inmogestion.com' },
        update: {
            tenantId: tenant.id,
        },
        create: {
            email: 'admin@inmogestion.com',
            password: hashedPassword,
            firstName: 'Ana',
            lastName: 'García',
            phone: '+593 99 987 6543',
            role: 'ADMIN',
            tenantId: tenant.id,
        },
    });
    console.log('✅ Users created and linked to Tenant');
    const clients = await Promise.all([
        prisma.client.create({
            data: {
                firstName: 'Roberto', lastName: 'Hernández', email: 'roberto@email.com',
                phone: '+593 99 111 2222', whatsapp: '+593991112222', source: 'REFERIDO',
                notes: 'Busca casa para familia de 5', userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.client.create({
            data: {
                firstName: 'María', lastName: 'López', email: 'maria.lopez@email.com',
                phone: '+593 99 333 4444', whatsapp: '+593993334444', source: 'WEB',
                notes: 'Interesada en departamentos en zona centro', userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.client.create({
            data: {
                firstName: 'Luis', lastName: 'Torres', email: 'luis.torres@email.com',
                phone: '+593 99 555 6666', whatsapp: '+593995556666', source: 'REDES',
                notes: 'Inversionista, busca locales comerciales', userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.client.create({
            data: {
                firstName: 'Sofía', lastName: 'Ramírez', email: 'sofia@email.com',
                phone: '+593 99 777 8888', source: 'PORTAL',
                notes: 'Primer compra, necesita asesoría completa', userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.client.create({
            data: {
                firstName: 'Alejandro', lastName: 'Morales',
                phone: '+593 99 999 0000', whatsapp: '+593999990000', source: 'DIRECTO',
                notes: 'Busca terreno para construir', userId: user.id, tenantId: tenant.id,
            },
        }),
    ]);
    console.log('✅ Clients created');
    const properties = await Promise.all([
        prisma.property.create({
            data: {
                title: 'Casa Residencial en Cumbayá', description: 'Hermosa casa de 3 niveles con acabados de lujo, amplio jardín y alberca.',
                type: 'CASA', operation: 'VENTA', status: 'DISPONIBLE', price: 420000, currency: 'USD',
                area: 350, bedrooms: 4, bathrooms: 3, parkingSpaces: 2,
                address: 'Av. Interoceánica Km 11.5', city: 'Quito', state: 'Pichincha',
                features: JSON.stringify(['Alberca', 'Jardín', 'Gimnasio', 'Cuarto de servicio', 'Roof garden']),
                userId: user.id, tenantId: tenant.id, isPublished: true,
            },
        }),
        prisma.property.create({
            data: {
                title: 'Departamento Moderno en La Carolina', description: 'Departamento de diseño contemporáneo con vista al parque.',
                type: 'APARTAMENTO', operation: 'ALQUILER', status: 'DISPONIBLE', price: 950, currency: 'USD',
                area: 120, bedrooms: 2, bathrooms: 2, parkingSpaces: 1,
                address: 'Av. República de El Salvador', city: 'Quito', state: 'Pichincha',
                features: JSON.stringify(['Balcón', 'Gym', 'Pet friendly', 'Seguridad 24h']),
                userId: user.id, tenantId: tenant.id, isPublished: true,
            },
        }),
        prisma.property.create({
            data: {
                title: 'Terreno Urbanizado en Tumbaco', description: 'Terreno ideal para desarrollo residencial.',
                type: 'TERRENO', operation: 'VENTA', status: 'DISPONIBLE', price: 180000, currency: 'USD',
                area: 800, address: 'Calle Los Tulipanes', city: 'Quito', state: 'Pichincha',
                userId: user.id, tenantId: tenant.id, isPublished: true,
            },
        }),
        prisma.property.create({
            data: {
                title: 'Local Comercial en Samborondón', description: 'Local en esquina con alto flujo peatonal y excelente visibilidad.',
                type: 'LOCAL', operation: 'ALQUILER', status: 'DISPONIBLE', price: 2100, currency: 'USD',
                area: 80, address: 'Av. Samborondón Km 2.5', city: 'Guayaquil', state: 'Guayas',
                features: JSON.stringify(['Esquina', 'Estacionamiento cercano', 'Alto flujo peatonal']),
                userId: user.id, tenantId: tenant.id, isPublished: true,
            },
        }),
        prisma.property.create({
            data: {
                title: 'Penthouse de Lujo en Miami Beach', description: 'Lujoso penthouse con vista panorámica al mar en zona premium.',
                type: 'APARTAMENTO', operation: 'VENTA', status: 'RESERVADA', price: 1250000, currency: 'USD',
                area: 280, bedrooms: 3, bathrooms: 4, parkingSpaces: 3,
                address: 'Collins Ave 4500', city: 'Miami', state: 'Florida',
                features: JSON.stringify(['Vista panorámica', 'Terraza', 'Jacuzzi', 'Cuarto de cine', 'Wine cellar']),
                userId: user.id, tenantId: tenant.id, isPublished: true,
            },
        }),
    ]);
    console.log('✅ Properties created');
    await Promise.all([
        prisma.prospect.create({
            data: {
                clientId: clients[0].id, userId: user.id, tenantId: tenant.id, stage: 'VISITA',
                score: 75, budget: 450000, propertyType: 'CASA', priority: 'ALTA',
                notes: 'Visitó propiedad en Cumbayá, muy interesado',
            },
        }),
        prisma.prospect.create({
            data: {
                clientId: clients[1].id, userId: user.id, tenantId: tenant.id, stage: 'INTERESADO',
                score: 60, budget: 1000, propertyType: 'APARTAMENTO', priority: 'MEDIA',
                notes: 'Solicitó información de depto en La Carolina',
            },
        }),
        prisma.prospect.create({
            data: {
                clientId: clients[2].id, userId: user.id, tenantId: tenant.id, stage: 'NEGOCIACION',
                score: 90, budget: 2000, propertyType: 'LOCAL', priority: 'ALTA',
                notes: 'Negociando precio del local en Samborondón',
            },
        }),
        prisma.prospect.create({
            data: {
                clientId: clients[3].id, userId: user.id, tenantId: tenant.id, stage: 'NUEVO',
                score: 30, budget: 200000, propertyType: 'APARTAMENTO', priority: 'BAJA',
            },
        }),
        prisma.prospect.create({
            data: {
                clientId: clients[4].id, userId: user.id, tenantId: tenant.id, stage: 'CONTACTADO',
                score: 45, budget: 1200000, propertyType: 'TERRENO', priority: 'MEDIA',
            },
        }),
    ]);
    console.log('✅ Prospects created');
    const now = new Date();
    await Promise.all([
        prisma.appointment.create({
            data: {
                title: 'Visita Casa Cumbayá', type: 'VISITA', status: 'PROGRAMADA',
                startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 10, 0),
                endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 0),
                location: 'Av. Interoceánica Km 11.5',
                clientId: clients[0].id, propertyId: properties[0].id, userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.appointment.create({
            data: {
                title: 'Reunión con María - Depto Carolina', type: 'REUNION', status: 'CONFIRMADA',
                startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 14, 0),
                endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 15, 0),
                location: 'Oficina principal',
                clientId: clients[1].id, propertyId: properties[1].id, userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.appointment.create({
            data: {
                title: 'Llamada seguimiento Luis', type: 'LLAMADA', status: 'PROGRAMADA',
                startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 30),
                endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 17, 0),
                clientId: clients[2].id, userId: user.id, tenantId: tenant.id,
            },
        }),
        prisma.appointment.create({
            data: {
                title: 'Firma contrato Local Samborondón', type: 'FIRMA', status: 'PROGRAMADA',
                startDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 11, 0),
                endDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 12, 0),
                location: 'Notaría Décima de Guayaquil',
                clientId: clients[2].id, propertyId: properties[3].id, userId: user.id, tenantId: tenant.id,
            },
        }),
    ]);
    console.log('✅ Appointments created');
    await Promise.all([
        prisma.interaction.create({
            data: {
                type: 'WHATSAPP', description: 'Envío de ficha de propiedad Casa Cumbayá',
                clientId: clients[0].id, userId: user.id, tenantId: tenant.id,
                date: new Date(now.getTime() - 2 * 60 * 60 * 1000),
            },
        }),
        prisma.interaction.create({
            data: {
                type: 'LLAMADA', description: 'Llamada inicial para conocer necesidades',
                clientId: clients[1].id, userId: user.id, tenantId: tenant.id,
                date: new Date(now.getTime() - 24 * 60 * 60 * 1000),
            },
        }),
        prisma.interaction.create({
            data: {
                type: 'EMAIL', description: 'Envío propuesta de precio Local Samborondón',
                clientId: clients[2].id, userId: user.id, tenantId: tenant.id,
                date: new Date(now.getTime() - 4 * 60 * 60 * 1000),
            },
        }),
        prisma.interaction.create({
            data: {
                type: 'VISITA', description: 'Visita al Penthouse en Reforma (Miami Beach)',
                clientId: clients[0].id, userId: user.id, tenantId: tenant.id,
                date: new Date(now.getTime() - 48 * 60 * 60 * 1000),
            },
        }),
        prisma.interaction.create({
            data: {
                type: 'NOTA', description: 'Cliente solicitó información sobre financiamiento',
                clientId: clients[3].id, userId: user.id, tenantId: tenant.id,
                date: new Date(now.getTime() - 3 * 60 * 60 * 1000),
            },
        }),
    ]);
    console.log('✅ Interactions created');
    await Promise.all([
        prisma.messageTemplate.create({
            data: {
                name: 'Presentación de Propiedad', channel: 'WHATSAPP',
                body: 'Hola {clientName}, te comparto la información de la propiedad que te interesó: {propertyTitle}. Precio: {propertyPrice} {propertyCurrency}. Ubicada en: {propertyAddress}. ¿Cuándo te gustaría agendar una visita?',
                tenantId: tenant.id,
            },
        }),
        prisma.messageTemplate.create({
            data: {
                name: 'Confirmación de Cita', channel: 'WHATSAPP',
                body: 'Hola {clientName}, te confirmo nuestra cita programada: {appointmentTitle} el día {appointmentDate} a las {appointmentTime}. Lugar: {appointmentLocation}. ¡Saludos!',
                tenantId: tenant.id,
            },
        }),
    ]);
    console.log('✅ Message Templates created');
    console.log('');
    console.log('🎉 Multi-Tenant Seed completado!');
    console.log('');
    console.log('🏢 Empresa Demo:  InmoGestión Demo');
    console.log('📧 Usuario demo: demo@inmogestion.com');
    console.log('🔑 Contraseña:   demo123456');
    console.log('');
    console.log('📧 Admin:        admin@inmogestion.com');
    console.log('🔑 Contraseña:   demo123456');
    console.log('');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map