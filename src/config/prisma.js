// src/config/prisma.js
import { PrismaClient } from '@prisma/client';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('Prisma');

let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // En desarrollo, reutilizar la misma instancia para evitar errores
  if (!global.prisma) {
    global.prisma = new PrismaClient({
      log: ['query', 'error', 'warn'],
    });

    // Loguear queries en desarrollo
    global.prisma.$use(async (params, next) => {
      const before = Date.now();
      const result = await next(params);
      const after = Date.now();

      logger.debug(`${params.model}.${params.action}`, {
        duration: `${after - before}ms`,
        where: params.args?.where,
      });

      return result;
    });
  }
  prisma = global.prisma;
}

export default prisma;