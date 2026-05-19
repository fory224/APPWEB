// src/utils/validators.js
import { z } from 'zod';

// ==================== QUOTES ====================
export const calculateQuoteSchema = z.object({
  webTypeId: z.string().min(1, 'Tipo de web requerido'),
  featureIds: z.array(z.string()).optional().default([]),
  timeline: z.enum(['express', 'standard', 'premium']),
  clientEmail: z.string().email('Email inválido').optional(),
});

export const saveQuoteSchema = z.object({
  webTypeId: z.string().min(1, 'Tipo de web requerido'),
  featureIds: z.array(z.string()).optional().default([]),
  timeline: z.enum(['express', 'standard', 'premium']),
  clientEmail: z.string().email('Email inválido').optional(),
  notes: z.string().optional(),
});

// ==================== AUTH ====================
export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  name: z.string().min(2, 'Nombre muy corto'),
  password: z.string().min(8, 'Contraseña debe tener al menos 8 caracteres')
    .regex(/[A-Z]/, 'Debe tener una mayúscula')
    .regex(/[0-9]/, 'Debe tener un número'),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Contraseña requerida'),
});

// ==================== PROJECTS ====================
export const createProjectSchema = z.object({
  name: z.string().min(3, 'Nombre muy corto'),
  description: z.string().optional(),
  clientId: z.string().min(1, 'Cliente requerido'),
  dueDate: z.string().datetime('Fecha inválida'),
  priority: z.enum(['low', 'medium', 'high']).optional().default('medium'),
});

export const updateProjectSchema = createProjectSchema.partial();

// ==================== MIDDLEWARE DE VALIDACIÓN ====================
export const validateData = (schema) => {
  return async (req, res, next) => {
    try {
      const validated = await schema.parseAsync(req.body);
      req.validated = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          status: 'error',
          message: 'Validación fallida',
          errors: error.errors.map(e => ({
            field: e.path.join('.'),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
};

// ==================== VALIDADORES PERSONALIZADOS ====================
export const validators = {
  email: z.string().email('Email inválido'),
  password: z.string().min(8, 'Contraseña muy corta'),
  uuid: z.string().uuid('ID inválido'),
  phone: z.string().regex(/^\+?[\d\s-()]{10,}$/, 'Teléfono inválido').optional(),
  url: z.string().url('URL inválida').optional(),
};

export default {
  calculateQuoteSchema,
  saveQuoteSchema,
  registerSchema,
  loginSchema,
  createProjectSchema,
  updateProjectSchema,
  validateData,
};