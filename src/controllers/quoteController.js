// src/controllers/quoteController.js
import * as quoteService from '../services/quoteService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse, paginatedResponse, errorResponse } from '../utils/apiResponse.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('QuoteController');

/**
 * POST /api/quotes/calculate
 * Calcula el precio de una cotización sin guardarla
 */
export const calculateQuote = asyncHandler(async (req, res) => {
  const { webTypeId, featureIds, timeline } = req.validated;
  
  const calculation = await quoteService.calculateQuote({
    webTypeId,
    featureIds,
    timeline,
  });

  successResponse(res, 'Cotización calculada', calculation, 200);
});

/**
 * POST /api/quotes
 * Guarda una cotización en la base de datos
 */
export const createQuote = asyncHandler(async (req, res) => {
  const { webTypeId, featureIds, timeline, clientEmail, notes } = req.validated;

  const quote = await quoteService.saveQuote({
    webTypeId,
    featureIds,
    timeline,
    clientEmail,
    notes,
    userId: req.user?.id, // Si está autenticado
  });

  successResponse(res, 'Cotización guardada', quote, 201);
});

/**
 * GET /api/quotes/:id
 * Obtiene una cotización específica
 */
export const getQuote = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const quote = await quoteService.getQuoteById(id);

  successResponse(res, 'Cotización obtenida', quote);
});

/**
 * GET /api/quotes
 * Obtiene las cotizaciones del usuario autenticado
 */
export const getUserQuotes = asyncHandler(async (req, res) => {
  if (!req.user) {
    return errorResponse(res, 'No autenticado', 401);
  }

  const { page = 1, limit = 10, status } = req.query;

  const result = await quoteService.getUserQuotes(req.user.id, {
    page: parseInt(page),
    limit: parseInt(limit),
    status,
  });

  paginatedResponse(res, result.quotes, result.total, result.page, result.limit);
});

/**
 * GET /api/quotes (admin)
 * Obtiene todas las cotizaciones
 */
export const getAllQuotes = asyncHandler(async (req, res) => {
  if (req.user?.role !== 'admin') {
    return errorResponse(res, 'No autorizado', 403);
  }

  const { page = 1, limit = 20, status, clientId } = req.query;

  const result = await quoteService.getAllQuotes({
    page: parseInt(page),
    limit: parseInt(limit),
    status,
    clientId,
  });

  paginatedResponse(res, result.quotes, result.total, result.page, result.limit);
});

/**
 * PATCH /api/quotes/:id/status
 * Actualiza el estado de una cotización
 */
export const updateQuoteStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  // Validar que sea admin o el dueño
  if (req.user?.role !== 'admin') {
    return errorResponse(res, 'No autorizado', 403);
  }

  const quote = await quoteService.updateQuoteStatus(id, status);

  successResponse(res, `Estado actualizado a ${status}`, quote);
});

export default {
  calculateQuote,
  createQuote,
  getQuote,
  getUserQuotes,
  getAllQuotes,
  updateQuoteStatus,
};