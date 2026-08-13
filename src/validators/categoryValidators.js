const { z } = require('zod')

const createCategorySchema = z.object({

  name: z.string().min(1, 'Name is required'),

  description: z.string().optional(),

  parent: z.string().nullable().optional()

})

const updateCategorySchema = z.object({

  name: z.string().min(1).optional(),

  description: z.string().optional(),

  parent: z.string().nullable().optional(),

  isActive: z.boolean().optional()

})

module.exports = { createCategorySchema, updateCategorySchema }