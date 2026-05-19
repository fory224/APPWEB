// src/services/quoteService.js
import prisma from '../config/prisma.js';
import { createLogger } from '../utils/logger.js';
import { AppError } from '../middleware/errorHandler.js';

const logger = createLogger('QuoteService');

/**
 * Calcula el precio de una cotización
 */
export const calculateQuote = async (data) => {
  const { webTypeId, featureIds = [], timeline } = data;

  logger.debug('Calculando cotización', { webTypeId, featureIds, timeline });

  // 1. Obtener tipo de web
  const webType = await prisma.webType.findUnique({
    where: { id: webTypeId },
  });

  if (!webType) {
    throw new AppError('Tipo de web no encontrado', 404);
  }

  // 2. Obtener features
  let featuresPrice = 0;
  if (featureIds.length > 0) {
    const features = await prisma.feature.findMany({
      where: { id: { in: featureIds } },
    });

    if (features.length !== featureIds.length) {
      throw new AppError('Una o más features no existen', 404);
    }

    featuresPrice = features.reduce((sum, f) => sum + f.price, 0);
  }

  // 3. Calcular subtotal
  const subtotal = webType.basePrice + featuresPrice;

  // 4. Aplicar descuento/recargo por timeline
  const timelineMultipliers = {
    express: 1.1,   // +10%
    standard: 1.0,  // Sin cambio
    premium: 0.85,  // -15%
  };

  const multiplier = timelineMultipliers[timeline] || 1.0;
  const discount = Math.round(subtotal * (multiplier - 1));
  const totalPrice = subtotal + discount;

  const result = {
    basePrice: webType.basePrice,
    featuresPrice,
    subtotal,
    discount,
    totalPrice,
    timeline,
    webType: {
      id: webType.id,
      name: webType.name,
    },
  };

  logger.debug('Cotización calculada', result);
  return result;
};

/**
 * Guarda una cotización en la base de datos
 */
export const saveQuote = async (data) => {
  const { webTypeId, featureIds = [], timeline, clientEmail, notes } = data;

  logger.debug('Guardando cotización', { webTypeId, clientEmail });

  // 1. Calcular precio
  const calculation = await calculateQuote({ webTypeId, featureIds, timeline });

  // 2. Crear cotización en BD
  const quote = await prisma.quote.create({
    data: {
      webTypeId,
      timeline,
      clientEmail: clientEmail || null,
      basePrice: calculation.basePrice,
      featuresPrice: calculation.featuresPrice,
      subtotal: calculation.subtotal,
      discount: calculation.discount,
      totalPrice: calculation.totalPrice,
      notes: notes || null,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // +30 días
      // Si el usuario está autenticado, vincular a su cuenta
      clientId: data.userId || null,
      // Vincular features
      features: {
        connect: featureIds.map(id => ({ id })),
      },
    },
    include: {
      webType: true,
      features: true,
      client: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  logger.info('Cotización guardada', { quoteId: quote.id });
  return quote;
};

/**
 * Obtiene una cotización por ID
 */
export const getQuoteById = async (quoteId) => {
  const quote = await prisma.quote.findUnique({
    where: { id: quoteId },
    include: {
      webType: true,
      features: true,
      client: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  if (!quote) {
    throw new AppError('Cotización no encontrada', 404);
  }

  return quote;
};

/**
 * Obtiene todas las cotizaciones de un usuario
 */
export const getUserQuotes = async (userId, options = {}) => {
  const { page = 1, limit = 10, status = null } = options;
  const skip = (page - 1) * limit;

  const where = {
    clientId: userId,
    ...(status && { status }),
  };

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: {
        webType: true,
        features: true,
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, page, limit };
};

/**
 * Actualiza el estado de una cotización
 */
export const updateQuoteStatus = async (quoteId, status) => {
  const validStatuses = ['pending', 'accepted', 'rejected'];
  
  if (!validStatuses.includes(status)) {
    throw new AppError('Estado inválido', 400);
  }

  const quote = await prisma.quote.update({
    where: { id: quoteId },
    data: { status },
    include: {
      webType: true,
      features: true,
    },
  });

  logger.info(`Cotización ${quoteId} marcada como ${status}`);
  return quote;
};

/**
 * Obtiene todas las cotizaciones (solo admin)
 */
export const getAllQuotes = async (options = {}) => {
  const { page = 1, limit = 20, status = null, clientId = null } = options;
  const skip = (page - 1) * limit;

  const where = {
    ...(status && { status }),
    ...(clientId && { clientId }),
  };

  const [quotes, total] = await Promise.all([
    prisma.quote.findMany({
      where,
      include: {
        webType: true,
        features: true,
        client: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.quote.count({ where }),
  ]);

  return { quotes, total, page, limit };
};

export default {
  calculateQuote,
  saveQuote,
  getQuoteById,
  getUserQuotes,
  updateQuoteStatus,
  getAllQuotes,
};