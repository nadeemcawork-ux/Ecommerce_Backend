const { z } = require('zod')

const createOrderSchema = z.object({

  items: z.array(

    z.object({

      product: z.string().min(1),
      quantity: z.number().int().positive(),

    })

  ).min(1, 'Order must contain at least one item'),

  shippingAddress: z.object({

    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zip: z.string().optional(),
    country: z.string().optional(),

  }).optional(),

})

const updateOrderStatusSchema = z.object({

  status: z.enum(['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']),

})

module.exports = { createOrderSchema, updateOrderStatusSchema }