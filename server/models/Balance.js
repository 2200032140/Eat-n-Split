// Balance model structure
class Balance {
  constructor(data) {
    this.id = data.id;
    this.fromUser = data.fromUser; // Who owes
    this.toUser = data.toUser;     // Who is owed
    this.amount = data.amount;
    this.groupId = data.groupId || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      fromUser: this.fromUser,
      toUser: this.toUser,
      amount: this.amount,
      groupId: this.groupId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Balance;

