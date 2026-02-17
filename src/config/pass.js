// src/config/pass.js
const passport = require('passport');
const JWTStrategy = require('passport-jwt').Strategy;
const ExtractJWT = require('passport-jwt').ExtractJwt;
const User = require('../models/user');

// Exportamos una función que recibe el secreto como parámetro
module.exports = (jwtSecret) => { // <--- CAMBIO CLAVE: Ahora es una función que recibe jwtSecret
  const opts = {
    jwtFromRequest: ExtractJWT.fromAuthHeaderAsBearerToken(),
    secretOrKey: jwtSecret // <--- Usamos el secreto pasado como argumento
  };

  // Puedes quitar la verificación CRÍTICO que pusimos antes, porque ahora el secreto se pasa
  // y la responsabilidad de que no sea undefined recae en app.js.
  // if (!jwtSecret) {
  //   console.error('CRÍTICO: JWT_SECRET no está cargado en config/pass.js. Verifique su .env.');
  // }

  passport.use(new JWTStrategy(opts, async (payload, done) => {
    try {
      const user = await User.findById(payload.id);
      if (!user) return done(null, false);
      return done(null, user);
    } catch (err) {
      return done(err, false);
    }
  }));

  return passport; // Devolvemos la instancia de passport ya configurada
};