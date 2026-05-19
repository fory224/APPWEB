// src/services/catalogService.js
import prisma from '../config/prisma.js';
import { createLogger } from '../utils/logger.js';

const logger = createLogger('CatalogService');

/**
 * Obtiene todos los tipos de web disponibles
 */
export const getWebTypes = async () => {
  const webTypes = await prisma.webType.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      basePrice: true,
      icon: true,
    },
    orderBy: { basePrice: 'asc' },
  });

  logger.debug(`Obtenidos ${webTypes.length} tipos de web`);
  return webTypes;
};

/**
 * Obtiene todas las features disponibles
 * Agrupadas por categoría
 */
export const getFeatures = async (grouped = false) => {
  const features = await prisma.feature.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      category: true,
    },
    orderBy: [{ category: 'asc' }, { price: 'asc' }],
  });

  if (!grouped) {
    return features;
  }

  // Agrupar por categoría
  const grouped_features = features.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {});

  logger.debug(`Obtenidas ${features.length} features en ${Object.keys(grouped_features).length} categorías`);
  return grouped_features;
};

/**
 * Obtiene un tipo de web por ID
 */
export const getWebTypeById = async (id) => {
  const webType = await prisma.webType.findUnique({
    where: { id },
  });

  return webType;
};

/**
 * Obtiene una feature por ID
 */
export const getFeatureById = async (id) => {
  const feature = await prisma.feature.findUnique({
    where: { id },
  });

  return feature;
};

export default {
  getWebTypes,
  getFeatures,
  getWebTypeById,
  getFeatureById,
};