// src/utils/jwt.js
const jwt = require('jsonwebtoken'); // Cambiado de 'import' a 'require'

const generateToken = (user) => {
  // Aquí la depuración: console.log('JWT_SECRET en generateToken:', process.env.JWT_SECRET);
  if (!process.env.JWT_SECRET) {
    console.error('Error: JWT_SECRET no está definido en process.env. Verifique su archivo .env y la carga de dotenv.');
    throw new Error('JWT_SECRET must be defined'); // Lanza un error más específico si no está definido
  }
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
};

module.exports = { // Cambiado de 'export const' a 'module.exports'
  generateToken
};