const mongoose = require('mongoose');

// esquema de una tarea en mongodb
const taskSchema = new mongoose.Schema(
  {
    titulo: {
      type: String,
      required: [true, 'el titulo es obligatorio'],
      trim: true
    },
    descripcion: {
      type: String,
      default: '',
      trim: true
    },
    fechaLimite: {
      type: Date,
      default: null
    },
    estado: {
      type: String,
      enum: ['pendiente', 'completado'],
      default: 'pendiente'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.models.Task || mongoose.model('Task', taskSchema);