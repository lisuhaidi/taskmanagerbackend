import Task from '../models/Task.js';
import PriorityTask from '../models/PriorityTask.js';
import { ValidationError, NotFoundError } from '../utils/AppError.js';
// Import ini aman karena db.js sudah kita migrasikan ke Deno sebelumnya
import { query } from '../database/db.js'; 

export default class TaskService {
  
  // Konstruktor bersih, dependensi logger disuntikkan dari index.js
  constructor(logger) {
    this.logger = logger;
  }

  // --- GET: Mendapatkan Semua Tugas Milik User ---
  async getAllTasks(userId) {
    const result = await query(
      'SELECT id, title, completed, priority FROM tasks WHERE user_id = $1 ORDER BY completed ASC, created_at DESC',
      [userId]
    );

    return result.rows.map(row => {
        if (row.priority) {
            return new PriorityTask(row.id, row.title, row.completed, row.priority);
        }
        return new Task(row.id, row.title, row.completed, row.priority);
    });
  }

  // --- ADD: Membuat Tugas Baru ---
  async addTask(userId, title, priority) {
    if (!title) throw new ValidationError('Judul wajib diisi');
    
    // Logika bisnis: Menambah prefix [URGENT] jika prioritas tinggi
    const finalTitle = priority === 'HIGH' ? `[URGENT] ${title}` : title;
    
    const insertResult = await query(
      'INSERT INTO tasks (user_id, title, priority) VALUES ($1, $2, $3) RETURNING id',
      [userId, finalTitle, priority]
    );

    const newTaskId = insertResult.rows[0].id;
    this.logger.info('TaskService', `Tugas baru dibuat oleh User ${userId}`);
    
    if (priority) {
      return new PriorityTask(newTaskId, finalTitle, false, priority);
    }
    return new Task(newTaskId, finalTitle, false);
  }

  // --- COMPLETE: Menandai Tugas Selesai ---
  async completeTask(taskId, userId) {
    const result = await query(
      'UPDATE tasks SET completed = TRUE WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    if (result.rowCount === 0) {
      throw new NotFoundError(`Task tidak ditemukan atau akses ditolak.`);
    }
    this.logger.info('TaskService', `Task ${taskId} diselesaikan oleh User ${userId}`);
    return { message: `Task ${taskId} selesai.` };
  }

  // --- UPDATE: Edit Judul dan Prioritas ---
  async updateTask(taskId, userId, title, priority) {
    const finalTitle = priority === 'HIGH' ? `[URGENT] ${title}` : title;
    const priorityToSave = priority === '' ? null : priority;

    const result = await query(
      'UPDATE tasks SET title = $1, priority = $2 WHERE id = $3 AND user_id = $4',
      [finalTitle, priorityToSave, taskId, userId]
    );

    if (result.rowCount === 0) {
      throw new NotFoundError('Task tidak ditemukan atau akses ditolak.');
    }
    
    this.logger.info('TaskService', `Task ${taskId} diupdate oleh User ${userId}`);
    return { id: taskId, title: finalTitle, priority: priorityToSave, message: 'Task berhasil diupdate' };
  }

  // --- DELETE: Hapus Task tertentu ---
  async deleteTask(taskId, userId) {
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 AND user_id = $2',
      [taskId, userId]
    );

    if (result.rowCount === 0) {
      throw new NotFoundError('Task tidak ditemukan atau akses ditolak.');
    }
    this.logger.info('TaskService', `Task ${taskId} dihapus oleh User ${userId}`);
    return { message: `Task ${taskId} berhasil dihapus permanen.` };
  }

  // --- DELETE ALL: Hapus SEMUA tugas milik user tertentu ---
  async deleteAllTasks(userId) {
    const result = await query('DELETE FROM tasks WHERE user_id = $1', [userId]);
    
    this.logger.info('TaskService', `Dihapus ${result.rowCount} tasks milik User ${userId}`);
    return { message: 'Semua tugas berhasil dimusnahkan.' };
  }
}