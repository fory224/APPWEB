// src/utils/apiResponse.js

/**
 * Respuesta exitosa de API
 * @param {Express.Response} res
 * @param {string} message
 * @param {any} data
 * @param {number} statusCode
 */
export const successResponse = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    status: 'success',
    message,
    data,
  });
};

/**
 * Respuesta de error de API
 * @param {Express.Response} res
 * @param {string} message
 * @param {number} statusCode
 * @param {any} errors
 */
export const errorResponse = (res, message, statusCode = 400, errors = null) => {
  return res.status(statusCode).json({
    status: 'error',
    message,
    ...(errors && { errors }),
  });
};

/**
 * Respuesta paginada
 * @param {Express.Response} res
 * @param {any[]} data
 * @param {number} total
 * @param {number} page
 * @param {number} limit
 */
export const paginatedResponse = (res, data, total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  
  return res.status(200).json({
    status: 'success',
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
};

/**
 * Respuesta validada
 * @param {Express.Response} res
 * @param {ZodError} error
 */
export const validationErrorResponse = (res, error) => {
  const errors = error.errors.map(e => ({
    field: e.path.join('.'),
    message: e.message,
  }));

  return res.status(400).json({
    status: 'error',
    message: 'Validación fallida',
    errors,
  });
};

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  validationErrorResponse,
};