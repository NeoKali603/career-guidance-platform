class User {
  constructor(data) {
    this.uid = data.uid;
    this.email = data.email;
    this.name = data.name;
    this.role = data.role;
    this.phone = data.phone;
    this.address = data.address;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
    this.status = data.status || 'active';
  }

  toFirestore() {
    return {
      uid: this.uid,
      email: this.email,
      name: this.name,
      role: this.role,
      phone: this.phone,
      address: this.address,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      status: this.status
    };
  }

  static fromFirestore(doc) {
    const data = doc.data();
    return new User(data);
  }
}

module.exports = User;