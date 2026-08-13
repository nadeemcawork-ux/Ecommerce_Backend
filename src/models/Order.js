const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },

    name: { type: String, required: true },

    price: { type: Number, required: true },

    quantity: { type: Number, required: true, min: 1 },

  },

  { _id: false }

);

const orderSchema = new mongoose.Schema(

  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    items: { type: [orderItemSchema], required: true, validate: (v) => v.length > 0 },

    totalAmount: { type: Number, required: true, min: 0 },

    status: {

      type: String,
      enum: ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending'

    },

    shippingAddress: {

      street: String, 
      city: String, 
      state: String, 
      zip: String, 
      country: String
      
    },

  },

  { timestamps: true }

)

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema)