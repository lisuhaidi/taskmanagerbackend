export default class User {
  constructor(id, username, password) {
    this.id = id;
    this.username = username;
    this.password = password; // Ingat, ini nanti berisi hash, bukan text asli
  }

  // Kita sembunyikan password saat object ini diubah jadi JSON
  // Supaya tidak sengaja terkirim ke frontend
  toJSON() {
    return {
      id: this.id,
      username: this.username
    };
  }
}