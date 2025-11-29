// src/models/PriorityTask.js
import Task from './Task.js';

export default class PriorityTask extends Task {
  constructor(id, title, completed, priorityLevel) {
    // SUPER: Panggil constructor Bapaknya (Task) untuk urus id, title, completed
    super(id, title, completed);
    
    // Simpan data tambahan khusus anak ini
    this.priorityLevel = priorityLevel;
  }

  // POLYMORPHISM: Kita ubah tampilan JSON khusus untuk class ini
  toJSON() {
    return {
      id: this.id,
      // Kita tambahkan label [URGENT] di judulnya secara otomatis
      title: `[URGENT: ${this.priorityLevel}] ${this.title}`,
      completed: this.completed,
      priority: this.priorityLevel,
      type: 'priority_task' // Penanda tipe
    };
  }
}