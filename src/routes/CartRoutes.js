const { Router } = require('express');
const cartController = require('../controllers/CartController');
const passport = require('passport');
const router = Router();

router.use(passport.authenticate('jwt', { session: false })); 
router.use(cartController.ensureCart); 

router.get('/', cartController.getCart);

router.post('/:productId', cartController.addProduct); 

router.delete('/:productId', cartController.removeProduct);

router.put('/:productId', cartController.updateProductQuantity); 

router.delete('/', cartController.clearCart);
module.exports = router;