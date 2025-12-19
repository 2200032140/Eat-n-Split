// Group model structure
class Group {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.description = data.description || null;
    this.members = data.members || [];
    this.createdBy = data.createdBy;
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      members: this.members,
      createdBy: this.createdBy,
      createdAt: this.createdAt
    };
  }
}

module.exports = Group;

