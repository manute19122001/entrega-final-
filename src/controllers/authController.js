// controllers/authController.js
// 1. Importaciones:
//
const { generateToken } = require("../utils/jwt");
const bcrypt = require("bcrypt");
const UserManager = require("../managers/UserManager");
const CartManager = require("../managers/Cart.manager");

const userManager = new UserManager();
const cartManager = new CartManager();

const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await userManager.getUserByEmail(email);
    if (!user) {
      // Para peticiones de formulario tradicionales, es mejor redirigir en lugar de enviar JSON
      // o manejar esto en un endpoint API específico para AJAX.
      // Aquí, asumiendo que el login también podría ser un POST de formulario:
      return res.redirect('/login?error=true&message=Credenciales inválidas');
      // Si el login se usa solo por API (AJAX), tu json() estaría bien.
    }
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.redirect('/login?error=true&message=Credenciales inválidas');
    }

    const token = generateToken(user);
    // Asumiendo que quieres una redirección después de un login exitoso también
    // Puedes establecer una cookie y luego redirigir.
    res
      .cookie("jwt", token, {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production"
      });
    // Redirigir al usuario a una página protegida o al dashboard
    return res.redirect('/products'); // O la ruta a donde quieres que vaya el usuario logueado
    // Si este endpoint se usa solo para API (AJAX), entonces res.json() es correcto.
  } catch (err) {
    console.error("Error en el login:", err);
    return res.redirect('/login?error=true&message=Error interno del servidor al iniciar sesión');
  }
};

const currentUser = async (req, res) => {
  if (req.user) {
    res.json(req.user);
  } else {
    res.status(401).json({ message: "No autenticado" });
  }
};

const register = async (req, res) => {
  try {
    const { first_name, last_name, email, age, password } = req.body;

    const existingUser = await userManager.getUserByEmail(email);
    if (existingUser) {
      // *** ESTE ES EL CAMBIO PRINCIPAL PARA EL ERROR DE EMAIL EXISTENTE ***
      // En lugar de JSON, redirigimos de vuelta a la página de registro
      // y pasamos el mensaje de error como un query parameter.
      return res.redirect('/register?error=true&message=El correo electrónico ya está registrado.');
    }

    const newUser = await userManager.createUser({
      first_name,
      last_name,
      email,
      age,
      password
    });

     if (newUser && newUser._id) {
         await cartManager.createCart(newUser._id);
         console.log(`Carrito creado exitosamente para el usuario: ${newUser._id}`);
     } else {
         console.warn("Advertencia: Usuario registrado, pero no se pudo crear el carrito.");
     }

    // *** ESTA ES LA REDIRECCIÓN DE ÉXITO ***
    // Redirigir a la página de login después de un registro exitoso.
    // Opcional: podrías añadir un query param para indicar éxito.
    res.redirect('/login?success=true&message=Registro exitoso. Por favor, inicia sesión.');

  } catch (err) {
    console.error("Error al registrar usuario:", err);
    // *** CAMBIO PARA MANEJAR ERRORES GENERALES DEL SERVIDOR DURANTE EL REGISTRO ***
    // Redirigir de vuelta a la página de registro con un mensaje de error genérico.
    res.redirect('/register?error=true&message=Error interno del servidor al registrar el usuario.');
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const resetToken = await userManager.generateResetToken(email);
    await userManager.sendPasswordResetEmail(email, resetToken);

    // Considerar redirigir en lugar de JSON si esta es una petición de formulario
    res.redirect('/forgot-password?success=true&message=Se ha enviado un enlace de restablecimiento de contraseña a tu email.');
  } catch (err) {
    console.error("Error en forgotPassword:", err.message);

    if (err.message.includes('No existe un usuario')) {
      return res.redirect('/forgot-password?error=true&message=' + encodeURIComponent(err.message));
    }
    return res.redirect('/forgot-password?error=true&message=Error al solicitar el restablecimiento de contraseña.');
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.redirect(`/reset-password/${token}?error=true&message=La nueva contraseña debe tener al menos 6 caracteres.`);
    }

    await userManager.resetPassword(token, newPassword);

    // Redirigir al login después de un restablecimiento exitoso
    res.redirect('/login?success=true&message=Tu contraseña ha sido restablecida con éxito. Inicia sesión.');
  } catch (err) {
    console.error("Error en resetPassword:", err.message);
    if (err.message.includes('inválido o ha expirado')) {
      return res.redirect(`/reset-password/${token}?error=true&message=` + encodeURIComponent(err.message));
    }
    return res.redirect(`/reset-password/${token}?error=true&message=Error al restablecer la contraseña.`);
  }
};

module.exports = {
  login,
  currentUser,
  register,
  forgotPassword,
  resetPassword
};
