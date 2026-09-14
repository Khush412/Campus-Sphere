const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Department = require('../src/models/Department');
const VaultDocument = require('../src/models/VaultDocument');
const ROLES = require('../src/constants/roles');

let mongoServer;
let hodToken;
let adminToken;
let studentToken;
let hodUser;
let testDept;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  testDept = await Department.create({
    name: 'Computer Science',
    code: 'CSE',
  });

  hodUser = await User.create({
    name: 'HOD User',
    email: 'hod.vault@campussphere.edu',
    password: 'password123',
    role: ROLES.HOD,
    departmentId: testDept._id,
    shift: 'GENERAL',
  });

  await User.create({
    name: 'Admin User',
    email: 'admin.vault@campussphere.edu',
    password: 'password123',
    role: ROLES.SUPER_ADMIN,
    shift: 'GENERAL',
  });

  await User.create({
    name: 'Student User',
    email: 'student.vault@campussphere.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    departmentId: testDept._id,
    shift: 'MORNING',
  });

  // Authenticate
  const hodLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'hod.vault@campussphere.edu', password: 'password123' });
  hodToken = hodLogin.body.data.accessToken;

  const adminLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'admin.vault@campussphere.edu', password: 'password123' });
  adminToken = adminLogin.body.data.accessToken;

  const studentLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'student.vault@campussphere.edu', password: 'password123' });
  studentToken = studentLogin.body.data.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await VaultDocument.deleteMany({});
});

describe('Department Vault Documents API Integration Tests', () => {
  it('should allow HOD to upload and create a vault document', async () => {
    const res = await request(app)
      .post('/api/v1/documents/vault')
      .set('Authorization', `Bearer ${hodToken}`)
      .send({
        title: 'Department Academic Curriculum Handbook 2026',
        category: 'SYLLABUS',
        scope: 'DEPARTMENT ONLY',
        description: 'Official department syllabus guidelines for 2026.',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Department Academic Curriculum Handbook 2026');
    expect(res.body.data.category).toBe('SYLLABUS');
    expect(res.body.data.uploadedBy.toString()).toBe(hodUser._id.toString());
  });

  it('should list vault documents scoped to department', async () => {
    await VaultDocument.create({
      title: 'Board of Studies Meeting Minutes',
      category: 'MINUTES',
      scope: 'DEPARTMENT ONLY',
      departmentId: testDept._id,
      uploadedBy: hodUser._id,
    });

    const res = await request(app)
      .get('/api/v1/documents/vault')
      .set('Authorization', `Bearer ${hodToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe('Board of Studies Meeting Minutes');
  });

  it('should allow HOD to delete an existing vault document', async () => {
    const doc = await VaultDocument.create({
      title: 'Old Department Guideline',
      category: 'GENERAL',
      scope: 'DEPARTMENT ONLY',
      departmentId: testDept._id,
      uploadedBy: hodUser._id,
    });

    const res = await request(app)
      .delete(`/api/v1/documents/vault/${doc._id}`)
      .set('Authorization', `Bearer ${hodToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const check = await VaultDocument.findById(doc._id);
    expect(check).toBeNull();
  });

  it('should prevent students from uploading to vault', async () => {
    const res = await request(app)
      .post('/api/v1/documents/vault')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({
        title: 'Unauthorized Student Doc',
        category: 'SYLLABUS',
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});
