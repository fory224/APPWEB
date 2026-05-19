// src/routes/catalog.js
import express from 'express';
import * as catalogController from '../controllers/catalogController.js';

const router = express.Router();

/**
 * GET /api/catalog
 * Obtiene el catálogo completo (tipos de web + features)
 */
router.get('/', catalogController.getCatalog);

/**
 * GET /api/catalog/web-types
 * Obtiene todos los tipos de web
 */
router.get('/web-types', catalogController.getWebTypes);

/**
 * GET /api/catalog/features
 * Obtiene todas las features
 * Query: grouped=true para agrupar por categoría
 */
router.get('/features', catalogController.getFeatures);

export default router;