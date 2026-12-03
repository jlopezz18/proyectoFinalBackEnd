const request = require('supertest');

// simulamos la conexion a bd para que los tests no dependan de un .env externo
jest.mock('../lib/db', () => jest.fn().mockResolvedValue());

// simulamos el modelo Task en memoria manteniendo ObjectIds validos de mongoose
jest.mock('../models/Task', () => {
  const { Types } = require('mongoose');
  const tasks = [];

  return {
    create: jest.fn(async (data) => {
      const nueva = {
        _id: new Types.ObjectId().toString(),
        titulo: data.titulo,
        descripcion: data.descripcion || '',
        fechaLimite: data.fechaLimite || null,
        estado: data.estado || 'pendiente',
        createdAt: new Date().toISOString()
      };
      tasks.push(nueva);
      return nueva;
    }),
    find: jest.fn(() => ({
      sort: jest.fn(async () => [...tasks].reverse())
    })),
    findById: jest.fn(async (id) => tasks.find((t) => t._id === id) || null),
    findByIdAndUpdate: jest.fn(async (id, data) => {
      const index = tasks.findIndex((t) => t._id === id);
      if (index === -1) return null;
      tasks[index] = { ...tasks[index], ...data };
      return tasks[index];
    }),
    findByIdAndDelete: jest.fn(async (id) => {
      const index = tasks.findIndex((t) => t._id === id);
      if (index === -1) return null;
      const [eliminada] = tasks.splice(index, 1);
      return eliminada;
    })
  };
});

const app = require('../app');

describe('API de gestion de tareas (/tasks)', () => {
  let tareaId;

  // 1. verificar que se puede crear una tarea
  test('POST /tasks debe crear una nueva tarea', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({
        titulo: 'terminar proyecto backend',
        descripcion: 'subir api a vercel y pasar tests',
        fechaLimite: '2026-12-15',
        estado: 'pendiente'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
    expect(res.body.titulo).toBe('terminar proyecto backend');
    expect(res.body.estado).toBe('pendiente');

    tareaId = res.body._id;
  });

  // 2. validar error cuando falta el titulo
  test('POST /tasks sin titulo debe devolver 400', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ descripcion: 'tarea sin titulo' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // 3. verificar que se puede actualizar una tarea
  test('PUT /tasks/:id debe actualizar una tarea existente', async () => {
    const res = await request(app)
      .put(`/tasks/${tareaId}`)
      .send({
        titulo: 'proyecto backend terminado',
        estado: 'completado'
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.titulo).toBe('proyecto backend terminado');
    expect(res.body.estado).toBe('completado');
  });

  // 4. verificar que se puede eliminar una tarea
  test('DELETE /tasks/:id debe eliminar la tarea', async () => {
    const res = await request(app).delete(`/tasks/${tareaId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(tareaId);

    const check = await request(app).get(`/tasks/${tareaId}`);
    expect(check.statusCode).toBe(404);
  });
});