// managers/CartManager.js
const Cart = require('../models/cart.model');
const Product = require('../models/product.model'); 
class CartManager {
  
  async getCartByUserId(userId) {
    
    return await Cart.findOne({ user: userId }).populate('products.product');
  }
  
  async createCart(userId) {
    const newCart = new Cart({ user: userId, products: [] });
    return await newCart.save();
  }

  async addProductToCart(userId, productId, quantity) {
    const cart = await Cart.findOne({ user: userId }); 
    if (!cart) {
      throw new Error('Carrito no encontrado para este usuario.');
    }
    const product = await Product.findById(productId);
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
   
    const productIndex = cart.products.findIndex(item => item.product.toString() === productId);
    let newTotalQuantity = quantity;
    if (productIndex > -1) {
      newTotalQuantity = cart.products[productIndex].quantity + quantity;
    }
    
    if (product.stock < newTotalQuantity) {
        throw new Error(`No hay suficiente stock para el producto "${product.name}". Stock disponible: ${product.stock}`);
    }
    if (productIndex > -1) {
      
      cart.products[productIndex].quantity = newTotalQuantity; 
    } else {
     
      cart.products.push({ product: productId, quantity });
    }
    return await cart.save();
  }
  
  async removeProductFromCart(userId, productId) { 
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new Error('Carrito no encontrado para este usuario.');
    }
   
    cart.products = cart.products.filter(item => item.product.toString()!== productId);
    return await cart.save();
  }
 
  async updateProductQuantity(userId, productId, newQuantity) { 
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new Error('Carrito no encontrado para este usuario.');
    }
    const product = await Product.findById(productId);
    if (!product) {
      throw new Error('Producto no encontrado.');
    }
    if (product.stock < newQuantity) {
        throw new Error(`No hay suficiente stock para el producto "${product.name}" para la cantidad solicitada. Stock disponible: ${product.stock}`);
    }
    const productIndex = cart.products.findIndex(item => item.product.toString() === productId);
    if (productIndex > -1) {
      cart.products[productIndex].quantity = newQuantity; 
    } else {
      throw new Error('Producto no encontrado en el carrito.'); 
    }
    return await cart.save();
  }
  
  async clearCart(userId) { 
    const cart = await Cart.findOne({ user: userId });
    if (!cart) {
      throw new Error('Carrito no encontrado para este usuario.');
    }
    cart.products = []; 
    return await cart.save();
  }
}
module.exports = CartManager;