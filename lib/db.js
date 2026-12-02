// conexion reutilizable a mongodb atlas para local y vercel
const mongoose = require('mongoose');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (!process.env.MONGO_URI) {
    throw new Error('falta la variable de entorno MONGO_URI');
  }
  await mongoose.connect(process.env.MONGO_URI);
};

module.exports = connectDB;