// Mock database for development without Firebase
class MockDatabase {
  constructor() {
    this.data = {
      users: [],
      students: [],
      institutions: [],
      companies: [],
      courses: [],
      applications: [],
      jobs: [],
      faculties: []
    };
    this.nextId = 1;
  }

  generateId() {
    return `mock_${this.nextId++}`;
  }

  // Generic methods for all collections
  async add(collection, data) {
    const id = this.generateId();
    const item = {
      id,
      ...data,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    if (!this.data[collection]) {
      this.data[collection] = [];
    }
    
    this.data[collection].push(item);
    return item;
  }

  async get(collection, id) {
    const items = this.data[collection] || [];
    return items.find(item => item.id === id);
  }

  async getAll(collection) {
    return this.data[collection] || [];
  }

  async query(collection, field, value) {
    const items = this.data[collection] || [];
    return items.filter(item => item[field] === value);
  }

  async update(collection, id, updates) {
    const items = this.data[collection] || [];
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error('Item not found');
    }
    
    items[index] = {
      ...items[index],
      ...updates,
      updatedAt: new Date()
    };
    
    return items[index];
  }

  async delete(collection, id) {
    const items = this.data[collection] || [];
    const index = items.findIndex(item => item.id === id);
    
    if (index === -1) {
      throw new Error('Item not found');
    }
    
    return items.splice(index, 1)[0];
  }
}

// Create singleton instance
const mockDb = new MockDatabase();

// Initialize with some sample data
const initializeSampleData = async () => {
  // Add sample institutions
  await mockDb.add('institutions', {
    name: 'National University of Lesotho',
    email: 'admissions@nul.ls',
    phone: '+266 22340601',
    address: 'Roma, Maseru, Lesotho',
    description: 'Premier higher education institution in Lesotho',
    type: 'university',
    status: 'active'
  });

  await mockDb.add('institutions', {
    name: 'Limkokwing University',
    email: 'info@limkokwing.ac.ls',
    phone: '+266 22317242',
    address: 'Maseru, Lesotho',
    description: 'Creative technological university',
    type: 'university',
    status: 'active'
  });

  // Add sample courses
  await mockDb.add('courses', {
    name: 'Computer Science',
    institutionId: 'mock_1',
    duration: '4 years',
    description: 'Bachelor of Science in Computer Science',
    requirements: 'High school diploma with mathematics',
    seats: 50,
    applied: 0,
    status: 'active'
  });

  await mockDb.add('courses', {
    name: 'Business Administration',
    institutionId: 'mock_1',
    duration: '3 years',
    description: 'Bachelor of Business Administration',
    requirements: 'High school diploma',
    seats: 100,
    applied: 0,
    status: 'active'
  });

  await mockDb.add('courses', {
    name: 'Graphic Design',
    institutionId: 'mock_2',
    duration: '3 years',
    description: 'Bachelor of Arts in Graphic Design',
    requirements: 'High school diploma with art background',
    seats: 40,
    applied: 0,
    status: 'active'
  });

  console.log(' Sample data initialized for development');
};

initializeSampleData();

module.exports = mockDb;