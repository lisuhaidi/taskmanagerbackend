// src/utils/Logger.js

export default class Logger {
  constructor() {
    // Kita bisa tambah konfigurasi di sini nanti (misal: simpan ke file)
  }

  // Method untuk info biasa
  info(context, message) {
    const timestamp = new Date().toISOString();
    console.log(`[INFO] [${timestamp}] [${context}]: ${message}`);
  }

  // Method untuk error
  error(context, message) {
    const timestamp = new Date().toISOString();
    console.error(`[ERROR] [${timestamp}] [${context}]: ${message}`);
  }
}