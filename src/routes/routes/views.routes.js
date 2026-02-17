const { Router } = require("express");

const router = Router();

router.get('/', (req, res) => {
  res.render('home', {
    title: 'Bienvenido a mi E-commerce',
    message: 'Esta es la página de inicio. ¡Explora nuestros productos!',
    user: req.user ? req.user.first_name : null
  });
});

router.get('/login', (req, res) => {
  res.render('login', { title: 'Iniciar Sesión' });
});

router.get('/register', (req, res) => {
  res.render('register', { title: 'Registrarse' });
});


router.get('/products', (req, res) => {
  res.render('products');
});

router.get('/reset-password/:token', (req, res) => {
  res.render('resetPassword', {
    title: 'Restablecer Contraseña',
    token: req.params.token
  });
});

module.exports = router;
