const Assignment = require('../models/Assignment');
const Faculty = require('../models/Faculty');
const AppError = require('../utils/AppError');
const ERROR_CODES = require('../constants/errorCodes');
const { successResponse } = require('../utils/apiResponse');
const asyncHandler = require('../middlewares/asyncHandler');

/**
 * @desc    Create / schedule a new Homework Assignment
 * @route   POST /api/v1/faculty-assignments
 * @access  Private/Faculty
 */
const createAssignment = asyncHandler(async (req, res, next) => {
  const { title, description, subjectId, semester, group, dueDate, maxMarks, status = 'PUBLISHED' } = req.body;

  // Verify uploader is registered Faculty
  const faculty = await Faculty.findOne({ userId: req.user.id });
  if (!faculty) {
    return next(new AppError('Only registered Faculty members can create assignments', 403, ERROR_CODES.FORBIDDEN));
  }

  const newAssignment = await Assignment.create({
    title,
    description,
    subjectId,
    semester: parseInt(semester, 10) || 1,
    group,
    dueDate,
    maxMarks: parseInt(maxMarks, 10) || 100,
    status: ['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'].includes(status) ? status : 'PUBLISHED',
    uploadedBy: req.user.id,
  });

  const populated = await newAssignment.populate([
    { path: 'subjectId', select: 'name code' },
    { path: 'uploadedBy', select: 'name' }
  ]);

  return successResponse(res, 201, 'Assignment created successfully', populated);
});

/**
 * @desc    Get Homework Assignments (filtered by subject and group/section)
 * @route   GET /api/v1/faculty-assignments
 * @access  Private
 */
const getAssignments = asyncHandler(async (req, res, _next) => {
  const { subjectId, group, status, semester } = req.query;
  const filter = {};

  if (subjectId) {
    filter.subjectId = subjectId;
  }
  if (group && group !== 'ALL') {
    filter.group = group;
  }
  if (status && status !== 'ALL') {
    filter.status = status;
  }
  if (semester) {
    filter.semester = parseInt(semester, 10);
  }

  // If requesting user is STUDENT, show assignments matching their cohort
  if (req.user && req.user.role === 'STUDENT') {
    const User = require('../models/User');
    const student = await User.findById(req.user.id);
    if (student) {
      if (!semester && student.semester) {
        filter.semester = student.semester;
      }
      if (student.group) {
        filter.$or = [
          { group: student.group },
          { group: 'ALL' },
          { group: null },
          { group: '' },
          { group: 'FULL_BATCH' }
        ];
      }
    }
    // Students only see published or closed assignments (not drafts)
    if (!status || status === 'ALL') {
      filter.status = { $in: ['PUBLISHED', 'CLOSED'] };
    }
  }

  const assignments = await Assignment.find(filter)
    .populate('subjectId', 'name code credits')
    .populate('uploadedBy', 'name email')
    .sort({ createdAt: -1 });

  // For students, attach helper fields so frontend can easily identify submission state
  if (req.user && req.user.role === 'STUDENT') {
    const studentIdStr = String(req.user.id);
    const enriched = assignments.map((a) => {
      const aObj = a.toObject();
      const mySub = a.submissions?.find((s) => String(s.studentId) === studentIdStr);
      aObj.mySubmission = mySub || null;
      if (mySub) {
        aObj.submissionStatus = mySub.status || 'SUBMITTED';
      }
      return aObj;
    });
    return successResponse(res, 200, 'Assignments retrieved successfully', enriched);
  }

  return successResponse(res, 200, 'Assignments retrieved successfully', assignments);
});

/**
 * @desc    Update Homework Assignment details
 * @route   PUT /api/v1/faculty-assignments/:id
 * @access  Private/Faculty/Admin
 */
const updateAssignment = asyncHandler(async (req, res, next) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  if (String(assignment.uploadedBy) !== String(req.user.id) && req.user.role !== 'SUPER_ADMIN') {
    return next(new AppError('Unauthorized to edit this assignment', 403, ERROR_CODES.FORBIDDEN));
  }

  const { title, description, dueDate, maxMarks, group, status } = req.body;
  if (title) {
    assignment.title = title;
  }
  if (description) {
    assignment.description = description;
  }
  if (dueDate) {
    assignment.dueDate = dueDate;
  }
  if (maxMarks) {
    assignment.maxMarks = parseInt(maxMarks, 10);
  }
  if (group) {
    assignment.group = group;
  }
  if (status && ['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'].includes(status)) {
    assignment.status = status;
  }

  await assignment.save();
  const populated = await assignment.populate([
    { path: 'subjectId', select: 'name code' },
    { path: 'uploadedBy', select: 'name' }
  ]);

  return successResponse(res, 200, 'Assignment updated successfully', populated);
});

/**
 * @desc    Update Homework Assignment Status (Draft, Publish, Close, Archive)
 * @route   PATCH /api/v1/faculty-assignments/:id/status
 * @access  Private/Faculty/Admin
 */
const updateAssignmentStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  if (!['DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED'].includes(status)) {
    return next(new AppError('Invalid status value', 400, ERROR_CODES.BAD_REQUEST));
  }

  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  if (String(assignment.uploadedBy) !== String(req.user.id) && req.user.role !== 'SUPER_ADMIN') {
    return next(new AppError('Unauthorized to update this assignment status', 403, ERROR_CODES.FORBIDDEN));
  }

  assignment.status = status;
  await assignment.save();

  const populated = await assignment.populate([
    { path: 'subjectId', select: 'name code' },
    { path: 'uploadedBy', select: 'name' }
  ]);

  return successResponse(res, 200, `Assignment status updated to ${status}`, populated);
});

/**
 * @desc    Delete a Homework Assignment
 * @route   DELETE /api/v1/faculty-assignments/:id
 * @access  Private/Faculty/Admin
 */
const deleteAssignment = asyncHandler(async (req, res, next) => {
  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  if (String(assignment.uploadedBy) !== String(req.user.id) && req.user.role !== 'SUPER_ADMIN') {
    return next(new AppError('Unauthorized to delete this assignment', 403, ERROR_CODES.FORBIDDEN));
  }

  await Assignment.findByIdAndDelete(req.params.id);

  return successResponse(res, 200, 'Assignment deleted successfully', null);
});

/**
 * @desc    Submit homework / coursework solution as a Student
 * @route   POST /api/v1/faculty-assignments/:id/submit
 * @access  Private/Student
 */
const submitAssignment = asyncHandler(async (req, res, next) => {
  let fileUrl = req.body.submissionUrl ? req.body.submissionUrl.trim() : '';
  if (req.file) {
    fileUrl = `/uploads/${req.file.filename}`;
  }

  if (!fileUrl) {
    return next(new AppError('Submission file or URL link is required', 400, ERROR_CODES.VALIDATION_ERROR));
  }

  const assignment = await Assignment.findById(req.params.id);
  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  if (assignment.status === 'DRAFT' || assignment.status === 'ARCHIVED') {
    return next(new AppError('This assignment is not accepting submissions', 400, ERROR_CODES.BAD_REQUEST));
  }

  const studentId = req.user.id;
  const isLate = assignment.dueDate && new Date() > new Date(assignment.dueDate);

  // Check if student already submitted - if so, update their existing submission
  if (!assignment.submissions) {
    assignment.submissions = [];
  }

  const existingSubIndex = assignment.submissions.findIndex(
    (s) => String(s.studentId) === String(studentId)
  );

  const submissionData = {
    studentId,
    submissionUrl: fileUrl,
    notes: req.body.notes ? req.body.notes.trim() : '',
    submittedAt: new Date(),
    status: isLate ? 'LATE' : 'SUBMITTED',
  };

  if (existingSubIndex >= 0) {
    const prevMarks = assignment.submissions[existingSubIndex].marksObtained;
    const prevFeedback = assignment.submissions[existingSubIndex].feedback;
    assignment.submissions[existingSubIndex] = {
      ...assignment.submissions[existingSubIndex].toObject(),
      ...submissionData,
      marksObtained: prevMarks,
      feedback: prevFeedback,
    };
  } else {
    assignment.submissions.push(submissionData);
  }

  await assignment.save();

  const mySub = assignment.submissions.find(
    (s) => String(s.studentId) === String(studentId)
  );

  return successResponse(res, 200, 'Assignment submitted successfully', mySub);
});

/**
 * @desc    Get all submissions for an assignment
 * @route   GET /api/v1/faculty-assignments/:id/submissions
 * @access  Private/Faculty/Admin
 */
const getAssignmentSubmissions = asyncHandler(async (req, res, next) => {
  const assignment = await Assignment.findById(req.params.id)
    .populate('subjectId', 'name code semester departmentId')
    .populate({
      path: 'submissions.studentId',
      select: 'name email rollNumber group',
    });

  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  // Find enrolled active students matching assignment cohort
  const User = require('../models/User');
  const studentFilter = {
    role: 'STUDENT',
    status: 'ACTIVE',
    semester: assignment.semester,
  };
  if (assignment.group && assignment.group !== 'ALL') {
    studentFilter.group = assignment.group;
  }
  if (assignment.subjectId && assignment.subjectId.departmentId) {
    studentFilter.$or = [
      { departmentId: assignment.subjectId.departmentId },
      { departmentId: null },
      { departmentId: { $exists: false } },
    ];
  }

  const enrolledStudents = await User.find(studentFilter)
    .select('name email rollNumber group')
    .lean();

  const submittedStudentIds = new Set(
    (assignment.submissions || []).map((s) => String(s.studentId?._id || s.studentId))
  );

  const pendingStudents = enrolledStudents.filter(
    (st) => !submittedStudentIds.has(String(st._id))
  );

  const stats = {
    totalEligible: enrolledStudents.length,
    submittedCount: (assignment.submissions || []).length,
    pendingCount: pendingStudents.length,
    gradedCount: (assignment.submissions || []).filter((s) => s.status === 'GRADED').length,
  };

  return successResponse(res, 200, 'Assignment submissions retrieved successfully', {
    assignment: {
      id: assignment._id,
      title: assignment.title,
      dueDate: assignment.dueDate,
      maxMarks: assignment.maxMarks,
      subject: assignment.subjectId,
      semester: assignment.semester,
      group: assignment.group,
    },
    submissions: assignment.submissions || [],
    pendingStudents,
    stats,
  });
});

/**
 * @desc    Grade a student assignment submission
 * @route   PATCH /api/v1/faculty-assignments/:id/submissions/:submissionId/grade
 * @access  Private/Faculty/Admin
 */
const gradeSubmission = asyncHandler(async (req, res, next) => {
  const { marksObtained, feedback } = req.body;
  const assignment = await Assignment.findById(req.params.id);

  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  const sub = assignment.submissions.id(req.params.submissionId);
  if (!sub) {
    return next(new AppError('Submission not found', 404, ERROR_CODES.NOT_FOUND));
  }

  if (marksObtained !== undefined && marksObtained !== null) {
    const numericMarks = Number(marksObtained);
    if (numericMarks < 0 || numericMarks > assignment.maxMarks) {
      return next(new AppError(`Marks must be between 0 and ${assignment.maxMarks}`, 400, ERROR_CODES.VALIDATION_ERROR));
    }
    sub.marksObtained = numericMarks;
    sub.status = 'GRADED';
  }

  if (feedback !== undefined) {
    sub.feedback = String(feedback).trim();
  }

  await assignment.save();

  return successResponse(res, 200, 'Submission graded successfully', sub);
});

/**
 * @desc    Send in-app reminder to pending students for an assignment
 * @route   POST /api/v1/faculty-assignments/:id/remind
 * @access  Private/Faculty/Admin/HOD
 */
const sendAssignmentReminder = asyncHandler(async (req, res, next) => {
  const { studentId, customMessage } = req.body;
  const assignment = await Assignment.findById(req.params.id).populate('subjectId', 'name code departmentId');

  if (!assignment) {
    return next(new AppError('Assignment not found', 404, ERROR_CODES.NOT_FOUND));
  }

  // Check authorization: faculty uploader or admin or HOD
  const isUploader = String(assignment.uploadedBy) === String(req.user.id);
  const isPrivileged = ['SUPER_ADMIN', 'COLLEGE_ADMIN', 'HOD'].includes(req.user.role);
  if (!isUploader && !isPrivileged) {
    return next(new AppError('Unauthorized to send reminders for this assignment', 403, ERROR_CODES.FORBIDDEN));
  }

  const User = require('../models/User');
  const notificationService = require('../services/notificationService');

  const formattedDueDate = assignment.dueDate
    ? new Date(assignment.dueDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'soon';

  const defaultMsg = `Reminder: Please submit your coursework for "${assignment.title}" (${assignment.subjectId?.name || 'Subject'}). Submission deadline: ${formattedDueDate}.`;
  const notificationMessage = customMessage ? customMessage.trim() : defaultMsg;
  const notificationTitle = `📝 Assignment Due: ${assignment.title}`;

  if (studentId) {
    // Target a single student
    const student = await User.findById(studentId);
    if (!student) {
      return next(new AppError('Target student not found', 404, ERROR_CODES.NOT_FOUND));
    }

    await notificationService.createNotification({
      recipientId: student._id,
      title: notificationTitle,
      message: notificationMessage,
      category: 'ASSIGNMENT',
      link: '/student/assignments',
      senderId: req.user.id,
      metadata: {
        assignmentId: assignment._id,
        subjectId: assignment.subjectId?._id,
        dueDate: assignment.dueDate,
      },
    });

    return successResponse(res, 200, `Reminder successfully sent to ${student.name}`, {
      remindedCount: 1,
      studentIds: [student._id],
    });
  }

  // Batch reminder for all pending enrolled students
  const studentFilter = {
    role: 'STUDENT',
    status: 'ACTIVE',
    semester: assignment.semester,
  };
  if (assignment.group && assignment.group !== 'ALL') {
    studentFilter.group = assignment.group;
  }
  if (assignment.subjectId && assignment.subjectId.departmentId) {
    studentFilter.$or = [
      { departmentId: assignment.subjectId.departmentId },
      { departmentId: null },
      { departmentId: { $exists: false } },
    ];
  }

  const enrolledStudents = await User.find(studentFilter).select('_id name');
  const submittedIds = new Set((assignment.submissions || []).map((s) => String(s.studentId?._id || s.studentId)));
  const pendingStudents = enrolledStudents.filter((st) => !submittedIds.has(String(st._id)));

  if (pendingStudents.length === 0) {
    return successResponse(res, 200, 'All students have already submitted this assignment', {
      remindedCount: 0,
      studentIds: [],
    });
  }

  const recipientIds = pendingStudents.map((s) => s._id);
  await notificationService.createBulkNotifications(recipientIds, {
    title: notificationTitle,
    message: notificationMessage,
    category: 'ASSIGNMENT',
    link: '/student/assignments',
    senderId: req.user.id,
    metadata: {
      assignmentId: assignment._id,
      subjectId: assignment.subjectId?._id,
      dueDate: assignment.dueDate,
    },
  });

  return successResponse(
    res,
    200,
    `Successfully sent due reminders to ${pendingStudents.length} pending student(s)`,
    {
      remindedCount: pendingStudents.length,
      studentIds: recipientIds,
    }
  );
});

module.exports = {
  createAssignment,
  getAssignments,
  updateAssignment,
  updateAssignmentStatus,
  deleteAssignment,
  submitAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  sendAssignmentReminder,
};
