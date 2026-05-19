// src/routes/quotes.js
import express from 'express';
import * as quoteController from '../controllers/quoteController.js';
import { validateData, calculateQuoteSchema, saveQuoteSchema } from '../utils/validators.js';

const router = express.Router();

/**
 * POST /api/quotes/calculate
 * Calcula precio sin guardar
 * Body: { webTypeId, featureIds[], timeline }
 */
router.post('/calculate', validateData(calculateQuoteSchema), quoteController.calculateQuote);

/**
 * POST /api/quotes
 * Guarda una cotización
 * Body: { webTypeId, featureIds[], timeline, clientEmail?, notes? }
 */
router.post('/', validateData(saveQuoteSchema), quoteController.createQuote);

/**
 * GET /api/quotes/:id
 * Obtiene una cotización específica
 */
router.get('/:id', quoteController.getQuote);

/**
 * GET /api/quotes
 * Obtiene cotizaciones del usuario (si está autenticado)
 * Query: page, limit, status
 */
router.get('/', quoteController.getUserQuotes);

/**
 * PATCH /api/quotes/:id/status
 * Actualiza estado de una cotización (solo admin)
 * Body: { status: "pending" | "accepted" | "rejected" }
 */
router.patch('/:id/status', quoteController.updateQuoteStatus);

export default router;