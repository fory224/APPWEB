// src/middleware/errorHandler.js
import { createLogger } from '../utils/logger.js';
import { errorResponse } from '../utils/apiResponse.js';

const logger = createLogger('ErrorHandler');

/**
 * Middleware de manejo de errores
 * Debe ser el último middleware registrado
 */
export const errorHandler = (err, req, res, next) => {
  logger.error('Error no controlado', {
    message: err.message,
    path: req.path,
    method: req.method,
    stack: err.stack,
  });

  // Error de validación de Zod
  if (err.name === 'ZodError') {
    const errors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return res.status(400).json({
      status: 'error',
      message: 'Validación fallida',
      errors,
    });
  }

  // Error de base de datos (Prisma)
  if (err.code && err.code.startsWith('P')) {
    let message = 'Error en la base de datos';
    let statusCode = 400;

    if (err.code === 'P2002') {
      message = `${err.meta?.target?.[0]} ya existe`;
      statusCode = 409; // Conflict
    } else if (err.code === 'P2025') {
      message = 'Recurso no encontrado';
      statusCode = 404;
    } else if (err.code === 'P2015') {
      message = 'Relación no encontrada';
      statusCode = 404;
    }

    return errorResponse(res, message, statusCode);
  }

  // Error de autenticación
  if (err.name === 'UnauthorizedError' || err.statusCode === 401) {
    return errorResponse(res, 'No autenticado', 401);
  }

  // Error de autorización
  if (err.statusCode === 403) {
    return errorResponse(res, 'No autorizado para esta acción', 403);
  }

  // Error genérico
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Error interno del servidor';

  errorResponse(res, message, statusCode);
};

/**
 * Wrapper para capturar errores en rutas async
 */
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * Clase personalizada para errores de aplicación
 */
export class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export default errorHandler;