import { Pool } from 'pg'; 

// 🦕 DENO CHANGE: Gunakan Deno.env.get()
// Pastikan key ini ada di .env lokal atau Dashboard Deno Deploy
const connectionString = Deno.env.get("DATABASE_URL");
console.log(connectionString);


// Validasi Koneksi
if (!connectionString || connectionString.includes('undefined') || connectionString.includes('tasks.db')) {
  // Pesan error disesuaikan agar jelas
  throw new Error("❌ DATABASE_URL ERROR: Koneksi ke PostgreSQL gagal. Pastikan Environment Variable 'DATABASE_URL' sudah diisi di Deno Deploy (Settings) atau file .env lokal.");
}

// 1. Buat Connection Pool untuk PostgreSQL
const pool = new Pool({
  connectionString: connectionString,
  ssl: {
    rejectUnauthorized: false, // Penting untuk koneksi ke Supabase/Cloud DB
  },
  max: 20, // Opsional: Batas maksimal koneksi di pool
  idleTimeoutMillis: 30000,
});

console.log("🐘 PostgreSQL Pool berhasil diinisialisasi dan siap digunakan.");

/**
 * Fungsi kueri utama untuk menjalankan SQL (SELECT, INSERT, UPDATE, DELETE).
 */
export async function query(text, params) {
  const client = await pool.connect(); 
  
  try {
    const result = await client.query(text, params);
    return result; 
  } catch (err) {
    console.error(`[SQL Error] Query: ${text}`, err);
    throw err;
  } finally {
    client.release(); 
  }
}