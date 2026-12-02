const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');

jest.setTimeout(15000);

describe('API de gestion de tareas (/tasks)', () => {
  let tareaId;

  // verificar que se puede crear una tarea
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

  //validar error cuando falta el titulo
  test('POST /tasks sin titulo debe devolver 400', async () => {
    const res = await request(app)
      .post('/tasks')
      .send({ descripcion: 'tarea sin titulo' });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  // verificar que se puede actualizar una tarea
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

  // verificar que se puede eliminar una tarea
  test('DELETE /tasks/:id debe eliminar la tarea', async () => {
    const res = await request(app).delete(`/tasks/${tareaId}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(tareaId);

    const check = await request(app).get(`/tasks/${tareaId}`);
    expect(check.statusCode).toBe(404);
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });
});