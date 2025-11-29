// src/services/UserService.js

// Import ini akan otomatis mengambil dari "npm:bcryptjs" karena sudah ada di deno.json
import bcrypt from 'bcryptjs';
import { sign } from 'hono/jwt'; 
import User from '../models/User.js';
import { ValidationError, AppError } from '../utils/AppError.js';
import { query } from '../database/db.js'; 

export default class UserService {
  
  /**
   * Konstruktor menerima logger dan secret key.
   * Kita tidak membaca process.env di sini supaya Service ini "bersih" dan mudah dites.
   */
  constructor(logger, jwtSecret) { 
    this.logger = logger;
    this.JWT_SECRET = jwtSecret; 
  }

  // --- REGISTER (DAFTAR BARU) ---
  async register(username, plainPassword) {
    if (!username || !plainPassword) {
      throw new ValidationError('Username dan Password wajib diisi');
    }

    // Cek duplikasi username
    const existingUsers = await query('SELECT id FROM users WHERE username = $1', [username]);
    if (existingUsers.rows.length > 0) {
      throw new ValidationError('Username sudah dipakai orang lain');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(plainPassword, 10);

    // Simpan ke DB
    const insertResult = await query(
      'INSERT INTO users (username, password) VALUES ($1, $2) RETURNING id',
      [username, hashedPassword]
    );
    
    const newUserId = insertResult.rows[0].id;

    this.logger.info('UserService', `User baru terdaftar: ${username}`);
    return new User(newUserId, username, hashedPassword);
  }

  // --- LOGIN (MASUK) ---
  async login(username, plainPassword) {
    // Ambil user berdasarkan username
    const userResult = await query('SELECT id, username, password FROM users WHERE username = $1', [username]);
    
    if (userResult.rows.length === 0) {
      throw new AppError('Username atau Password salah', 401); 
    }

    const user = userResult.rows[0];

    // Bandingkan password (bcryptjs native)
    const isMatch = await bcrypt.compare(plainPassword, user.password);
    
    if (!isMatch) {
      throw new AppError('Username atau Password salah', 401);
    }

    // Buat Payload Token
    const payload = {
      sub: user.id, // Subject (ID User)
      username: user.username,
      exp: Math.floor(Date.now() / 1000) + (60 * 60) // Expire dalam 1 jam
    };

    // Sign token menggunakan Hono JWT (Kompatibel penuh dengan Deno)
    const token = await sign(payload, this.JWT_SECRET);
    
    this.logger.info('UserService', `User login: ${username}`);
    
    return { user: new User(user.id, user.username, user.password), token };
  }

  // --- FITUR TAMBAHAN: LIHAT SEMUA USER ---
  async getAllUsernames() {
    const result = await query('SELECT username FROM users ORDER BY username ASC');
    return result.rows.map(row => row.username);
  }
}