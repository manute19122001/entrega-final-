// Importamos el ProductManager
const ProductManager = require('../managers/product.manager'); 
const productManager = new ProductManager(); 
const productController = {
  
 getAllProducts: async (req, res) => {
  try {
    const products = await productManager.getAll();

    res.render('products', {
      title: 'Lista de Productos',
      products: products
    });

  } catch (err) {
    console.error("Error al obtener productos:", err);
    res.status(500).send("Error interno del servidor");
  }
},

  
  getProductById: async (req, res) => {
    try {
      const { id } = req.params; 
      const product = await productManager.getById(id);
      if (!product) {
        return res.status(404).json({ message: "Producto no encontrado." });
      }
      res.json(product);
    } catch (err) {
      console.error(`Error al obtener el producto ${req.params.id}:`, err);
      res.status(500).json({ message: "Error interno del servidor al obtener el producto." });
    }
  },
  
  createProduct: async (req, res) => {
    try {
      const productData = req.body; 
      const newProduct = await productManager.create(productData);
      res.status(201).json(newProduct); 
    } catch (err) {
      console.error("Error al crear producto:", err);
      res.status(500).json({ message: "Error interno del servidor al crear el producto." });
    }
  }
  
};
module.exports = productController;