class Institution {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.email = data.email;
    this.phone = data.phone;
    this.address = data.address;
    this.description = data.description;
    this.logo = data.logo;
    this.website = data.website;
    this.type = data.type;
    this.faculties = data.faculties || [];
    this.courses = data.courses || [];
    this.status = data.status || 'pending';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  toFirestore() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      phone: this.phone,
      address: this.address,
      description: this.description,
      logo: this.logo,
      website: this.website,
      type: this.type,
      faculties: this.faculties,
      courses: this.courses,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Institution;