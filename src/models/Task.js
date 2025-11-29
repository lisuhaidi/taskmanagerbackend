export default class Task {
  constructor(id, title, completed) {
    this.id = id;
    this.title = title;
    this.completed = Boolean(completed);
  }

  toggleStatus() {
    this.completed = !this.completed;
  }
}