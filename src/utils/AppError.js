// Kita buat base class error khusus aplikasi kita
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Error yang kita ketahui (bukan bug sistem)
  }
}

// Turunan 1: Error Validasi (400)
export class ValidationError extends AppError {
  constructor(message) {
    super(message, 400);
  }
}

// Turunan 2: Error Data Tidak Ditemukan (404)
export class NotFoundError extends AppError {
  constructor(message) {
    super(message, 404);
  }
}