const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    name: { 
        
        type: String, 
        required: true, 
        trim: true 
    },

    sku: {

        type: String, 
        required: true, 
        unique: true, 
        uppercase: true, 
        trim: true 
    },

    description: {

         type: String, 
         trim: true 
    },

    price: {

         type: Number, 
         required: true, 
         min: 0 
    }, 

    salePrice: {

      type: Number,
      min: 0,
      validate: {

        validator: function (value) {
          
          return value === undefined || value === null || value < this.price;

        },

        message: 'Sale price must be less than regular price',

      },

    },

    stock: { 
        
        type: Number, 
        required: true, 
        min: 0, 
        default: 0
    },

    category: {

      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,

    },

    status: {
      type: String,
      enum: ['active', 'inactive', 'draft'],
      default: 'active',

    },

    images: [{ type: String }],

  },

  { timestamps: true }

)


productSchema.index({ name: 'text', description: 'text' });

productSchema.index({ category: 1 });

productSchema.index({ status: 1, category: 1, price: 1 });

module.exports = mongoose.model('Product', productSchema);