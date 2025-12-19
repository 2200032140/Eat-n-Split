// User model structure
class User {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email || null;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt
    };
  }
}

module.exports = User;

