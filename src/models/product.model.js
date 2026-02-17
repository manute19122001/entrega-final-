const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const ProductSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true 
  },
  description: {
    type: String,
    required: false 
  },
  price: {
    type: Number,
    required: true,
    min: 0 
  },
  stock: {
    type: Number,
    required: true,
    default: 0,
    min: 0 
  },
  category: {
    type: String,
    required: false 
  },
  thumbnail: {
    type: String,
    required: false 
  }
}, {
  timestamps: true 
});
module.exports = mongoose.model('Product', ProductSchema);