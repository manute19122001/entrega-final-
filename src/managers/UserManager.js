// managers/UserManager.js
const User = require('../models/user'); // Asegúrate de que la ruta sea correcta a tu modelo de usuario
const crypto = require('crypto'); // Módulo nativo de Node.js para generar tokens
const transporter = require('../config/nodemailer'); // Importa el transporter de Nodemailer (que crearemos)
const bcrypt = require('bcrypt'); // ¡IMPORTANTE! Asegúrate de que tienes bcrypt para hashear contraseñas
class UserManager {
  async getUserByEmail(email) {
    return await User.findOne({ email });
  }
  // <<<--- LA LÍNEA module.exports = UserManager; ESTABA AQUÍ, Y NO VA AQUÍ
  async getUserById(id) {
    return await User.findById(id);
  }
  async createUser(userData) {
    
    
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10); 
    }
    const user = new User(userData);
    return await user.save();
  }
  
  async generateResetToken(email) {
    const user = await this.getUserByEmail(email); 
    if (!user) {
      throw new Error('No existe un usuario registrado con ese email.');
    }
    
    const resetToken = crypto.randomBytes(20).toString('hex');
    
    
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpires = Date.now() + 3600000; 
    await user.save();
    return resetToken; 
  }
  async sendPasswordResetEmail(userEmail, token) {
    const mailOptions = {
      to: userEmail,
      from: process.env.EMAIL_USER, 
      subject: 'Restablecimiento de Contraseña para tu cuenta de E-commerce',
      html: `
        <p>Hola,</p>
        <p>Estás recibiendo este correo porque se ha solicitado el restablecimiento de contraseña para tu cuenta.</p>
        <p>Por favor, haz clic en el siguiente enlace para completar el proceso:</p>
        <p><a href="${process.env.FRONTEND_URL}/reset-password/${token}">Restablecer Contraseña</a></p>
        <p>Este enlace es válido por 1 hora.</p>
        <p>Si no solicitaste esto, por favor, ignora este correo.</p>
      `
    };
    await transporter.sendMail(mailOptions);
    console.log(`Email de restablecimiento enviado a ${userEmail}`);
  }
  async resetPassword(token, newPassword) {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() } 
    });
    if (!user) {
      throw new Error('El token de restablecimiento de contraseña es inválido o ha expirado.');
    }
    
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetPasswordToken = undefined; 
    user.resetPasswordExpires = undefined; 
    await user.save();
    return user;
  }
}

module.exports = UserManager;