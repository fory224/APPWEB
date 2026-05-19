// src/seed.js
import prisma from './config/prisma.js';
import { createLogger } from './utils/logger.js';

const logger = createLogger('Seed');

async function main() {
  try {
    logger.info('🌱 Iniciando seeding de datos...');

    // Limpiar datos existentes
    logger.info('🗑️  Limpiando datos existentes...');
    await prisma.quote.deleteMany();
    await prisma.feature.deleteMany();
    await prisma.webType.deleteMany();
    await prisma.user.deleteMany();

    // ==================== TIPOS DE WEB ====================
    logger.info('📝 Creando tipos de web...');
    
    const webTypes = await prisma.webType.createMany({
      data: [
        {
          name: 'Landing Page',
          description: 'Página de presentación simple y profesional',
          basePrice: 80000, // $800 en centavos
          icon: 'landing',
        },
        {
          name: 'Blog / Revista',
          description: 'Sitio de contenido con artículos y categorías',
          basePrice: 120000, // $1200
          icon: 'blog',
        },
        {
          name: 'Web Corporativa',
          description: 'Sitio empresarial con múltiples secciones',
          basePrice: 180000, // $1800
          icon: 'corporate',
        },
        {
          name: 'E-commerce',
          description: 'Tienda online completa con carrito de compras',
          basePrice: 250000, // $2500
          icon: 'ecommerce',
        },
        {
          name: 'Proyecto Custom',
          description: 'Solución personalizada según tus necesidades',
          basePrice: 350000, // $3500
          icon: 'custom',
        },
      ],
    });

    logger.info(`✅ ${webTypes.count} tipos de web creados`);

    // ==================== FEATURES ====================
    logger.info('🎯 Creando features...');

    const features = await prisma.feature.createMany({
      data: [
        // Comunicación
        {
          name: 'Formulario de contacto',
          description: 'Formulario para que visitantes se comuniquen',
          price: 20000, // $200
          category: 'comunicacion',
        },
        {
          name: 'Integración email',
          description: 'Envío automático de correos',
          price: 15000, // $150
          category: 'comunicacion',
        },
        
        // Pagos
        {
          name: 'Pasarela de pago',
          description: 'Integración Stripe, PayPal, etc',
          price: 60000, // $600
          category: 'pagos',
        },

        // Contenido
        {
          name: 'Sistema de blog',
          description: 'Gestor de contenido y artículos',
          price: 40000, // $400
          category: 'contenido',
        },
        {
          name: 'Galería de imágenes',
          description: 'Galería visual con lightbox',
          price: 15000, // $150
          category: 'contenido',
        },

        // SEO y Analytics
        {
          name: 'SEO avanzado',
          description: 'Optimización SEO completa',
          price: 30000, // $300
          category: 'seo',
        },
        {
          name: 'Analytics integrado',
          description: 'Google Analytics y reporte de tráfico',
          price: 20000, // $200
          category: 'analytics',
        },

        // Usuarios
        {
          name: 'Sistema de cuentas',
          description: 'Login, registro y perfiles de usuario',
          price: 50000, // $500
          category: 'usuarios',
        },
        {
          name: 'Panel de administración',
          description: 'CMS para gestionar contenido',
          price: 40000, // $400
          category: 'usuarios',
        },

        // Integraciones
        {
          name: 'Integración API',
          description: 'Conexión con APIs externas',
          price: 40000, // $400
          category: 'integraciones',
        },
        {
          name: 'Redes sociales',
          description: 'Integración con redes sociales',
          price: 15000, // $150
          category: 'integraciones',
        },

        // Performance
        {
          name: 'CDN y caché',
          description: 'Optimización de velocidad',
          price: 25000, // $250
          category: 'performance',
        },
        {
          name: 'SSL / Certificado',
          description: 'Certificado HTTPS seguro',
          price: 10000, // $100
          category: 'seguridad',
        },
      ],
    });

    logger.info(`✅ ${features.count} features creadas`);

    // ==================== USUARIOS ====================
    logger.info('👥 Creando usuarios de ejemplo...');

    const users = await prisma.user.createMany({
      data: [
        {
          email: 'admin@quoter.com',
          name: 'Admin User',
          password: 'hashed_password_here', // Se hace hash en autenticación
          role: 'admin',
        },
        {
          email: 'client@example.com',
          name: 'Cliente Ejemplo',
          password: 'hashed_password_here',
          role: 'client',
        },
      ],
    });

    logger.info(`✅ ${users.count} usuarios creados`);

    logger.info('✅ ¡Seeding completado exitosamente!');

  } catch (error) {
    logger.error('❌ Error en seeding', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();