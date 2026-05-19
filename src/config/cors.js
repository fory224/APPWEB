// src/config/cors.js
import cors from 'cors';
import { env } from './env.js';

/**
 * Configuración de CORS segura
 * Solo permite peticiones desde FRONTEND_URL
 */
export const corsConfig = cors({
  origin: function (origin, callback) {
    const whitelist = [
      env.FRONTEND_URL,
      'http://localhost:3000',
      'http://localhost:3001',
    ];

    if (!origin || whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS no permitido'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 86400, // 24 horas
});

export default corsConfig;