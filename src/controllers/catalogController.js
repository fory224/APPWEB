// src/controllers/catalogController.js
import * as catalogService from '../services/catalogService.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { successResponse } from '../utils/apiResponse.js';

/**
 * GET /api/catalog/web-types
 * Obtiene todos los tipos de web disponibles
 */
export const getWebTypes = asyncHandler(async (req, res) => {
  const webTypes = await catalogService.getWebTypes();
  successResponse(res, 'Tipos de web obtenidos', webTypes);
});

/**
 * GET /api/catalog/features
 * Obtiene todas las features disponibles
 * Query: grouped=true para agrupar por categoría
 */
export const getFeatures = asyncHandler(async (req, res) => {
  const { grouped } = req.query;
  const features = await catalogService.getFeatures(grouped === 'true');
  successResponse(res, 'Features obtenidas', features);
});

/**
 * GET /api/catalog
 * Obtiene el catálogo completo (tipos + features)
 */
export const getCatalog = asyncHandler(async (req, res) => {
  const [webTypes, features] = await Promise.all([
    catalogService.getWebTypes(),
    catalogService.getFeatures(false),
  ]);

  successResponse(res, 'Catálogo obtenido', {
    webTypes,
    features,
  });
});

export default {
  getWebTypes,
  getFeatures,
  getCatalog,
};