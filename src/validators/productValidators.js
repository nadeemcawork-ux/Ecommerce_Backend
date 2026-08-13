const { z } = require('zod')

const createProductSchema = z.object({

  name: z.string().min(1),
  sku: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  salePrice: z.number().positive().optional(),
  stock: z.number().int().min(0),
  category: z.string().min(1),
  status: z.enum(['active', 'inactive', 'draft']).optional(),
  images: z.array(z.string()).optional(),

})

const updateProductSchema = createProductSchema.partial()

module.exports = { createProductSchema, updateProductSchema }