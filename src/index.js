// src/index.js
import express from 'express';
import { env } from './config/env.js';
import { corsConfig } from './config/cors.js';
import { requestLogger } from './middleware/requestLogger.js';
import { errorHandler, asyncHandler } from './middleware/errorHandler.js';
import prisma from './config/prisma.js';
import { createLogger } from './utils/logger.js';

// Importar rutas
import authRoutes from './routes/auth.js';
import quoteRoutes from './routes/quotes.js';
import catalogRoutes from './routes/catalog.js';

const logger = createLogger('App');
const app = express();

// ==================== MIDDLEWARE GLOBAL ====================

// Logger de requests
app.use(requestLogger);

// CORS
app.use(corsConfig);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== SALUD CHECK ====================
app.get('/health', asyncHandler(async (req, res) => {
  // Verificar conexión a BD
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      database: 'connected',
      uptime: process.uptime(),
    });
  } catch (error) {
    logger.error('Health check failed - BD no disponible', error);
    return res.status(503).json({
      status: 'error',
      message: 'Base de datos no disponible',
    });
  }
}));

// ==================== RUTAS API ====================

// Health/Status
app.get('/api/status', asyncHandler(async (req, res) => {
  return res.json({
    status: 'running',
    version: '1.0.0',
    environment: env.NODE_ENV,
  });
}));

// Autenticación
app.use('/api/auth', authRoutes);

// Catálogo (público)
app.use('/api/catalog', catalogRoutes);

// Cotizador
app.use('/api/quotes', quoteRoutes);

// ==================== RUTA 404 ====================
app.use((req, res) => {
  res.status(404).json({
    status: 'error',
    message: `Ruta no encontrada: ${req.method} ${req.path}`,
  });
});

// ==================== ERROR HANDLER (ÚLTIMO) ====================
app.use(errorHandler);

// ==================== SERVIDOR ====================
const startServer = async () => {
  try {
    // Verificar conexión a BD
    await prisma.$queryRaw`SELECT 1`;
    logger.info('✅ Conectado a base de datos');
    
    app.listen(env.PORT, () => {
      logger.info(`🚀 Servidor corriendo en puerto ${env.PORT}`);
      logger.info(`📍 URL: http://localhost:${env.PORT}`);
      logger.info(`🌍 Entorno: ${env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('❌ Error al iniciar servidor', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('⏹️  Cerrando servidor...');
  await prisma.$disconnect();
  process.exit(0);
});

startServer();

export default app;