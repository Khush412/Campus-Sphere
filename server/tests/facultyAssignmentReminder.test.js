const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');
const Department = require('../src/models/Department');
const Course = require('../src/models/Course');
const Branch = require('../src/models/Branch');
const Subject = require('../src/models/Subject');
const Assignment = require('../src/models/Assignment');
const Notification = require('../src/models/Notification');
const ROLES = require('../src/constants/roles');

let mongoServer;
let facultyToken;
let studentToken;
let facultyUser;
let student1;
let student2;
let testSubject;
let testAssignment;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);

  const dept = await Department.create({
    name: 'Computer Science',
    code: 'CSE',
  });

  const course = await Course.create({
    name: 'Bachelor of Technology',
    code: 'BTECH',
    durationYears: 4,
    departmentId: dept._id,
  });

  const branch = await Branch.create({
    name: 'Computer Science and Engineering',
    code: 'CSE',
    courseId: course._id,
    departmentId: dept._id,
  });

  facultyUser = await User.create({
    name: 'Prof Turing',
    email: 'turing.faculty@campussphere.edu',
    password: 'password123',
    role: ROLES.FACULTY,
    departmentId: dept._id,
    shift: 'GENERAL',
  });

  student1 = await User.create({
    name: 'Alice Cooper',
    email: 'alice.student@campussphere.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    departmentId: dept._id,
    semester: 4,
    group: 'A',
    rollNumber: 'CS401',
    status: 'ACTIVE',
  });

  student2 = await User.create({
    name: 'Bob Marley',
    email: 'bob.student@campussphere.edu',
    password: 'password123',
    role: ROLES.STUDENT,
    departmentId: dept._id,
    semester: 4,
    group: 'A',
    rollNumber: 'CS402',
    status: 'ACTIVE',
  });

  testSubject = await Subject.create({
    name: 'Algorithms Lab',
    sequenceNo: 1,
    branchId: branch._id,
    departmentId: dept._id,
    semester: 4,
    credits: 3,
    type: 'PRACTICAL',
  });

  testAssignment = await Assignment.create({
    title: 'Lab 4: Dynamic Programming',
    description: 'Implement Knapsack 0/1 and submit report',
    subjectId: testSubject._id,
    semester: 4,
    group: 'A',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    maxMarks: 50,
    uploadedBy: facultyUser._id,
    status: 'PUBLISHED',
    submissions: [
      {
        studentId: student1._id,
        submissionUrl: 'https://github.com/alice/knapsack',
        notes: 'Completed all test cases',
        submittedAt: new Date(),
        status: 'SUBMITTED',
      },
    ],
  });

  // Log in
  const facultyLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'turing.faculty@campussphere.edu', password: 'password123' });
  facultyToken = facultyLogin.body.data.accessToken;

  const studentLogin = await request(app)
    .post('/api/v1/auth/login')
    .send({ email: 'alice.student@campussphere.edu', password: 'password123' });
  studentToken = studentLogin.body.data.accessToken;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Faculty Assignment Submissions & Direct Reminders API', () => {
  it('GET /api/v1/faculty-assignments/:id/submissions should return submissions, pending students, and cohort stats', async () => {
    const res = await request(app)
      .get(`/api/v1/faculty-assignments/${testAssignment._id}/submissions`)
      .set('Authorization', `Bearer ${facultyToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.submissions.length).toBe(1);
    expect(res.body.data.pendingStudents.length).toBe(1);
    expect(String(res.body.data.pendingStudents[0]._id)).toBe(String(student2._id));
    expect(res.body.data.stats).toEqual(
      expect.objectContaining({
        submittedCount: 1,
        pendingCount: 1,
        totalEligible: 2,
      })
    );
  });

  it('POST /api/v1/faculty-assignments/:id/remind should send direct in-app reminder to a specific pending student', async () => {
    const res = await request(app)
      .post(`/api/v1/faculty-assignments/${testAssignment._id}/remind`)
      .set('Authorization', `Bearer ${facultyToken}`)
      .send({
        studentId: student2._id,
        customMessage: 'Please submit your DP lab solution before Sunday midnight!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.remindedCount).toBe(1);

    const notification = await Notification.findOne({
      recipientId: student2._id,
      category: 'ASSIGNMENT',
    });
    expect(notification).not.toBeNull();
    expect(notification.title).toContain('Lab 4: Dynamic Programming');
    expect(notification.message).toBe('Please submit your DP lab solution before Sunday midnight!');
    expect(notification.link).toBe('/student/assignments');
  });

  it('POST /api/v1/faculty-assignments/:id/remind without studentId should send bulk reminders to all pending students', async () => {
    await Notification.deleteMany({});

    const res = await request(app)
      .post(`/api/v1/faculty-assignments/${testAssignment._id}/remind`)
      .set('Authorization', `Bearer ${facultyToken}`)
      .send({});

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.remindedCount).toBe(1);

    const count = await Notification.countDocuments({ category: 'ASSIGNMENT' });
    expect(count).toBe(1);
  });

  it('POST /api/v1/faculty-assignments/:id/remind should return 403 Forbidden when called by unauthorized student', async () => {
    const res = await request(app)
      .post(`/api/v1/faculty-assignments/${testAssignment._id}/remind`)
      .set('Authorization', `Bearer ${studentToken}`)
      .send({});

    expect(res.status).toBe(403);
  });
});
