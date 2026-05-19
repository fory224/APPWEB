// src/middleware/requestLogger.js
import { createLogger } from '../utils/logger.js';

const logger = createLogger('HTTP');

/**
 * Middleware que logea todas las requests HTTP
 */
export const requestLogger = (req, res, next) => {
  const startTime = Date.now();
  const requestId = Math.random().toString(36).substr(2, 9);

  // Guardar info en request
  req.requestId = requestId;

  // Loguear request inicial
  logger.debug(`${req.method} ${req.path}`, {
    requestId,
    ip: req.ip,
    userAgent: req.get('user-agent')?.substring(0, 50),
    body: req.body,
  });

  // Interceptar res.json() para loguear respuesta
  const originalJson = res.json.bind(res);
  
  res.json = function(data) {
    const duration = Date.now() - startTime;
    const statusCode = res.statusCode;
    
    logger.info(`${req.method} ${req.path} - ${statusCode}`, {
      requestId,
      duration: `${duration}ms`,
      statusCode,
    });

    // Si es error, loguear detalles
    if (statusCode >= 400 && data?.message) {
      logger.warn(`Error ${statusCode}: ${data.message}`, {
        requestId,
        statusCode,
        data,
      });
    }

    return originalJson(data);
  };

  next();
};

export default requestLogger;