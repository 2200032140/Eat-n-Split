// Expense model structure
class Expense {
  constructor(data) {
    this.id = data.id;
    this.groupId = data.groupId;
    this.description = data.description;
    this.amount = data.amount;
    this.paidBy = data.paidBy;
    this.splitType = data.splitType; // 'equal', 'exact', 'percentage'
    this.splitDetails = data.splitDetails || {};
    this.createdAt = data.createdAt || new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      groupId: this.groupId,
      description: this.description,
      amount: this.amount,
      paidBy: this.paidBy,
      splitType: this.splitType,
      splitDetails: this.splitDetails,
      createdAt: this.createdAt
    };
  }
}

module.exports = Expense;

