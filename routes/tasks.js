const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');

const router = express.Router();

// crear una nueva tarea
router.post('/', async (req, res) => {
  try {
    const { titulo, descripcion, fechaLimite, estado } = req.body;

    if (!titulo || titulo.trim() === '') {
      return res.status(400).json({ error: 'el campo titulo es obligatorio' });
    }

    if (estado && !['pendiente', 'completado'].includes(estado)) {
      return res.status(400).json({ error: 'el estado debe ser pendiente o completado' });
    }

    const nuevaTarea = await Task.create({
      titulo,
      descripcion,
      fechaLimite,
      estado
    });

    res.status(201).json(nuevaTarea);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// obtener todas las tareas
router.get('/', async (req, res) => {
  try {
    const tareas = await Task.find().sort({ createdAt: -1 });
    res.status(200).json(tareas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// obtener una tarea especifica
router.get('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'id de tarea no valido' });
    }

    const tarea = await Task.findById(req.params.id);
    if (!tarea) {
      return res.status(404).json({ error: 'tarea no encontrada' });
    }

    res.status(200).json(tarea);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// actualizar una tarea
router.put('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'id de tarea no valido' });
    }

    const { estado } = req.body;
    if (estado && !['pendiente', 'completado'].includes(estado)) {
      return res.status(400).json({ error: 'el estado debe ser pendiente o completado' });
    }

    const tareaActualizada = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!tareaActualizada) {
      return res.status(404).json({ error: 'tarea no encontrada' });
    }

    res.status(200).json(tareaActualizada);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// eliminar una tarea
router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'id de tarea no valido' });
    }

    const tareaEliminada = await Task.findByIdAndDelete(req.params.id);
    if (!tareaEliminada) {
      return res.status(404).json({ error: 'tarea no encontrada' });
    }

    res.status(200).json({ mensaje: 'tarea eliminada correctamente', id: req.params.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;