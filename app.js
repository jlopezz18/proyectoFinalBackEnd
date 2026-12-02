require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./lib/db');
const taskRoutes = require('./routes/tasks');

const app = express();

app.use(cors());
app.use(express.json());

// ruta para comprobar si la api esta online
app.get('/', (req, res) => {
  res.status(200).json({ mensaje: 'api de gestion de tareas funcionando' });
});

// asegura conexion con mongodb antes de entrar a cualquier ruta de tareas
app.use('/tasks', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    res.status(500).json({ error: 'error al conectar con la base de datos' });
  }
});

app.use('/tasks', taskRoutes);

module.exports = app;