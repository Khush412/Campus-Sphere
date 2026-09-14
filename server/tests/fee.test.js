const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Department = require('../src/models/Department');
const Course = require('../src/models/Course');
const Branch = require('../src/models/Branch');
const Notification = require('../src/models/Notification');
const ROLES = require('../src/constants/roles');

jest.setTimeout(30000);

let mongoServer;
let adminToken;
let hodToken;
let studentToken;
let testDept;
let testCourse;
let testBranch;
let testStudent;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  // 1. Setup Department, Course, Branch
  testDept = await Department.create({
    name: 'Information Technology Department',
    code: 'IT',
    description: 'IT Department',
  });

  testCourse = await Course.create({
    name: 'Bachelor of Technology',
    code: 'B.TECH',
    durationYears: 4,
    semesters: 8,
  });

  testBranch = await Branch.create({
    name: 'Information Technology',
    code: 'IT',
    courseId: testCourse._id,
    hostingDepartmentId: testDept._id,
  });

  // 2. Setup Super Admin
  const admin = await User.create({
    name: 'Main Admin',
    email: 'fee.admin@campussphere.edu',
    password: 'password123',
    role: ROLES.SUPER_ADMIN,
  });

  // 3. Setup HOD
  const hod = await User.create({
    name: 'HOD User',
    email: 'fee.hod@campussphere.edu',
    password: 'password123',
    role: ROLES.HOD,
    departmentId: testDept._id,
    shift: 'GENERAL',
  });

  // 4. Setup Student
  testStudent = await User.create({
    name: 'Aarav Patel',
    email: 'aarav@campussphere.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    departmentId: testDept._id,
    courseId: testCourse._id,
    branchId: testBranch._id,
    semester: 4,
    status: 'ACTIVE',
  });

  // Log in all users
  const adminRes = await request(app).post('/api/v1/auth/login').send({
    email: admin.email,
    password: 'password123',
  });
  adminToken = adminRes.body.data.accessToken;

  const hodRes = await request(app).post('/api/v1/auth/login').send({
    email: hod.email,
    password: 'password123',
  });
  hodToken = hodRes.body.data.accessToken;

  const studentRes = await request(app).post('/api/v1/auth/login').send({
    email: testStudent.email,
    password: 'password123',
  });
  studentToken = studentRes.body.data.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Fee Management & Department Dues API Suite', () => {
  it('should validate and reject negative custom fees', async () => {
    const res = await request(app)
      .post('/api/v1/fees/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: testDept._id.toString(),
        customFees: { tuition: -500 },
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should generate bulk fees for students in department and set PENDING status', async () => {
    const res = await request(app)
      .post('/api/v1/fees/generate')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: testDept._id.toString(),
        customFees: {
          tuition: 50000,
          lab: 10000,
          library: 4000,
          hostel: 7000,
          extracurricular: 3000,
          misc: 1500,
          miscReason: 'Sports Kit',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.matchedCount).toBeGreaterThanOrEqual(1);

    const updated = await User.findById(testStudent._id);
    expect(updated.feeStatus).toBe('PENDING');
    expect(updated.feeDues.tuition).toBe(50000);
    expect(updated.feeDues.extracurricular).toBe(3000);
    expect(updated.feeDues.misc).toBe(1500);
    expect(updated.noDuesIssuedAt).toBeNull();
  });

  it('should retrieve department fee defaulters without route param collision with /:id', async () => {
    const res = await request(app)
      .get(`/api/v1/users/department/${testDept._id.toString()}/fees`)
      .set('Authorization', `Bearer ${hodToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    const defaulter = res.body.data.find((s) => s.id === testStudent._id.toString());
    expect(defaulter).toBeDefined();
    expect(defaulter.feeStatus).toBe('PENDING');
    expect(defaulter.feeDues.tuition).toBe(50000);
  });

  it('should allow student to pay fees and generate official receipt', async () => {
    const res = await request(app)
      .post('/api/v1/fees/pay')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.receiptId).toBeDefined();
    expect(res.body.data.isCleared).toBe(true);

    const updated = await User.findById(testStudent._id);
    expect(updated.feeStatus).toBe('CLEARED');
    expect(updated.noDuesIssuedAt).not.toBeNull();
    expect(updated.feeDues.tuition).toBe(0);
  });

  it('should retrieve receipts for student', async () => {
    const res = await request(app)
      .get('/api/v1/fees/receipts')
      .set('Authorization', `Bearer ${studentToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].receiptNumber).toBeDefined();
  });

  it('should allow admin to view student receipt by receiptId', async () => {
    const studentReceiptsRes = await request(app)
      .get('/api/v1/fees/receipts')
      .set('Authorization', `Bearer ${studentToken}`);

    const receiptId = studentReceiptsRes.body.data[0].receiptId;

    const res = await request(app)
      .get(`/api/v1/fees/receipts/${receiptId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.receiptId).toBe(receiptId);
  });

  it('should broadcast fee due reminders to unpaid students', async () => {
    // 1. Put student back to PENDING dues
    await User.findByIdAndUpdate(testStudent._id, {
      feeStatus: 'PENDING',
      feeDues: { tuition: 45000, lab: 8500, library: 3000, hostel: 0, extracurricular: 0, misc: 0, miscReason: '' },
    });

    // 2. Clear existing notifications for clean count
    await Notification.deleteMany({ recipientId: testStudent._id });

    // 3. Admin sends broadcast reminder for department
    const res = await request(app)
      .post('/api/v1/fees/remind')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        departmentId: testDept._id.toString(),
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.remindedCount).toBeGreaterThanOrEqual(1);

    const notif = await Notification.findOne({
      recipientId: testStudent._id,
      category: 'FEE_PAYMENT',
    });
    expect(notif).toBeDefined();
    expect(notif.link).toBe('/student/fees');
    expect(notif.message).toContain('₹56,500');
  });

  it('should allow sending an individual fee due reminder with a custom message', async () => {
    const customText = 'Final reminder before semester exam registrations close.';
    const res = await request(app)
      .post('/api/v1/fees/remind')
      .set('Authorization', `Bearer ${hodToken}`)
      .send({
        studentId: testStudent._id.toString(),
        customMessage: customText,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.remindedCount).toBe(1);

    const notif = await Notification.findOne({
      recipientId: testStudent._id,
      message: customText,
    });
    expect(notif).toBeDefined();
  });

  it('should forbid students from broadcasting fee reminders', async () => {
    const res = await request(app)
      .post('/api/v1/fees/remind')
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});

    expect(res.status).toBe(403);
  });
});
