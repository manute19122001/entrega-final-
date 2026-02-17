
// src/app.js

// 1. ESTO SE MANTIENE COMO LA PRIMERA LÍNEA EJECUTABLE.
require('dotenv').config();


if (!process.env.JWT_SECRET) {
  console.error('ERROR CRÍTICO: JWT_SECRET no se cargó desde el archivo .env. Asegúrese de que el archivo .env exista y esté configurado correctamente.');
  process.exit(1); 
}

const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');


const sessionsRouter = require('./routes/sessions');
const productsRouter = require('./routes/products.router');
const cartsRouter = require('./routes/CartRoutes');
const viewsRouter = require('./routes/routes/views.routes.js');
const express = require("express");
const { engine } = require("express-handlebars");
const path = require("path");

const app = express();

// Configuración de Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

mongoose.set('strictQuery', false);
mongoose.connect('mongodb://localhost:27017/mydatabase')
  .then(() => console.log('MongoDB conectado'))
  .catch(err => console.error(err));
app.use(express.json());

app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());


const passport = require('./config/pass')(process.env.JWT_SECRET); 
app.use(passport.initialize()); 

app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(process.cwd(), "src", "views"));

app.use(express.static(path.join(__dirname, 'public')));
app.use("/",viewsRouter)
app.use('/api/products', productsRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/carts', cartsRouter);

const port = 3000; 
app.listen(port, () => {
  console.log(`Servidor escuchando en el puerto ${port}`);
  console.log(`Visita http://localhost:${port}`);
});