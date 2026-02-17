const mongoose = require('mongoose'); 
const userSchema = new mongoose.Schema({
  first_name: {
    type: String,
    required: true 
  },
  last_name: {
    type: String,
    required: true 
  },
  email: {
    type: String,
    unique: true,
    required: true 
  },
  age: {
    type: Number,
    
  },
  password: {
    type: String,
    required: true 
  },
  cart: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Cart',
    default: null 
  },
  role: {
    type: String,
    enum: ['user', 'admin'], 
    default: 'user'
  },
  resetPasswordToken: String, 
  resetPasswordExpires: Date  
}, {
  timestamps: true 
});
module.exports = mongoose.model('User', userSchema);
