import { Hono } from 'hono';
import { jwt } from 'hono/jwt';
import { HTTPException } from 'hono/http-exception';
import { cors } from 'hono/cors'; 

// 🎯 FIX: Import db.js
// Pastikan file db.js Tuanku juga menggunakan "npm:pg" sesuai deno.json
import './database/db.js'; 

import TaskService from './services/TaskService.js';
import UserService from './services/UserService.js';
import Logger from './utils/Logger.js';
import { AppError } from './utils/AppError.js';

// --- INITIALIZATION ---
const app = new Hono();
const logger = new Logger();

// 🦕 DENO CHANGE: Menggunakan Deno.env.get()
const JWT_SECRET = Deno.env.get("JWT_SECRET") || 'kunci_cadangan_jika_lupa_set_env'; 
const PORT = parseInt(Deno.env.get("PORT") || "3000");

// DEBUG: Cek apakah rahasia terbaca
console.log("RAHASIA SAAT INI:", JWT_SECRET);

// ⚠️ Service Initialization
const taskService = new TaskService(logger); 
const userService = new UserService(logger, JWT_SECRET); 

// --- MIDDLEWARE ---
const penjagaPintu = jwt({ secret: JWT_SECRET });
app.use('/*', cors());


// --- PUBLIC ROUTES (Auth) ---


app.post('/auth/register', async (c) => { 
  try {
    const body = await c.req.json();
    const newUser = await userService.register(body.username, body.password); 
    return c.json({ message: 'Registrasi berhasil', data: newUser }, 201);
  } catch (err) { throw err; }
});

app.post('/auth/login', async (c) => { 
  try {
    const body = await c.req.json();
    const result = await userService.login(body.username, body.password); 
    return c.json(result);
  } catch (err) { throw err; }
});


// --- MIDDLEWARE (Satpam) ---
app.use('/tasks/*', penjagaPintu);
app.use('/users/*', penjagaPintu);


// --- PRIVATE ROUTES (Tasks) ---

app.get('/tasks', async (c) => { 
  const currentUser = c.get('jwtPayload');
  const tasks = await taskService.getAllTasks(currentUser.sub); 
  return c.json({ data: tasks });
});

app.post('/tasks', async (c) => { 
  try {
    const body = await c.req.json();
    const currentUser = c.get('jwtPayload');
    const newTask = await taskService.addTask(currentUser.sub, body.title, body.priority); 
    return c.json({ data: newTask }, 201);
  } catch (err) { throw err; }
});

app.patch('/tasks/:id/complete', async (c) => { 
  try {
    const id = c.req.param('id');
    const currentUser = c.get('jwtPayload');
    const result = await taskService.completeTask(id, currentUser.sub); 
    return c.json(result);
  } catch (err) { throw err; }
});

app.put('/tasks/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const currentUser = c.get('jwtPayload');
    const result = await taskService.updateTask(id, currentUser.sub, body.title, body.priority); 
    return c.json({ data: result });
  } catch (err) { throw err; }
});

app.delete('/tasks/:id', async (c) => { 
  try {
    const id = c.req.param('id');
    const currentUser = c.get('jwtPayload');
    const result = await taskService.deleteTask(id, currentUser.sub); 
    return c.json(result);
  } catch (err) { throw err; }
});

app.delete('/tasks', async (c) => { 
  try {
    const currentUser = c.get('jwtPayload');
    const result = await taskService.deleteAllTasks(currentUser.sub); 
    return c.json(result);
  } catch (err) { throw err; }
});


// --- PRIVATE ROUTES (Users Stats) ---

app.get('/users/list', async (c) => { 
  const list = await userService.getAllUsernames(); 
  return c.json({ 
    message: 'Daftar Pengguna', 
    total: list.length, 
    data: list 
  });
});


// --- ERROR HANDLER ---
app.onError((err, c) => {
  if (err instanceof HTTPException) {
    return c.json({ status: 'fail', message: err.message }, err.status);
  }
  if (err instanceof AppError) {
    return c.json({ status: 'fail', message: err.message }, err.statusCode);
  }
  console.error(err);
  return c.json({ status: 'error', message: 'Internal Server Error' }, 500);
});

// 🦕 DENO CHANGE: Native Server
console.log(`Server running on port ${PORT}`);

Deno.serve({ 
  port: PORT, 
  onListen: ({ port, hostname }) => {
    console.log(`🚀 Server started at http://${hostname}:${port}`);
  }
}, app.fetch);