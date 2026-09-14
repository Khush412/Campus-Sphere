const User = require('../models/User');
const Branch = require('../models/Branch');
const AppError = require('../utils/AppError');
const ERROR_CODES = require('../constants/errorCodes');
const ROLES = require('../constants/roles');

const buildReceiptForStudent = (user) => {
  const studentId = user._id || user.id;
  const feeStatus = user.feeStatus || 'CLEARED';
  const feeDues = user.feeDues || { tuition: 0, hostel: 0, library: 0, lab: 0, extracurricular: 0, misc: 0, miscReason: '' };
  const totalDues =
    Number(feeDues.tuition || 0) +
    Number(feeDues.hostel || 0) +
    Number(feeDues.library || 0) +
    Number(feeDues.lab || 0) +
    Number(feeDues.extracurricular || 0) +
    Number(feeDues.misc || 0);

  const baseTuition = 45000;
  const baseLab = 8500;
  const baseLibrary = 3000;
  const baseHostel = 6500;
  const baseExtracurricular = 2000;
  const baseMisc = 0;
  const totalBaseFee = baseTuition + baseLab + baseLibrary + baseHostel + baseExtracurricular + baseMisc;
  const totalPaid = Math.max(0, totalBaseFee - totalDues);

  if (totalPaid === 0 && feeStatus !== 'CLEARED') {
    return null;
  }

  const receiptId = `RCP-${String(studentId).slice(-6).toUpperCase()}-SEM${user.semester || 1}`;
  const receiptNumber = `REC-2026-${user.rollNumber || String(studentId).slice(-6).toUpperCase()}`;
  const transactionId = `TXN-ERP-${String(studentId).slice(-6).toUpperCase()}`;

  const issueDate = user.noDuesIssuedAt || user.updatedAt || user.createdAt || new Date();

  const tuitionPaid = Math.max(0, baseTuition - Number(feeDues.tuition || 0));
  const labPaid = Math.max(0, baseLab - Number(feeDues.lab || 0));
  const libraryPaid = Math.max(0, baseLibrary - Number(feeDues.library || 0));
  const hostelPaid = Math.max(0, baseHostel - Number(feeDues.hostel || 0));
  const extracurricularPaid = Math.max(0, baseExtracurricular - Number(feeDues.extracurricular || 0));
  const miscPaid = Math.max(0, baseMisc - Number(feeDues.misc || 0));

  return {
    id: receiptId,
    receiptId,
    receiptNumber,
    transactionId,
    studentId: String(studentId),
    studentName: user.name,
    rollNumber: user.rollNumber || 'N/A',
    email: user.email,
    course: user.courseId?.name || user.courseId?.code || 'Bachelor of Engineering',
    branch: user.branchId?.name || user.branchId?.code || 'Computer Science & Engineering',
    semester: user.semester || 1,
    group: user.group || 'G1',
    academicYear: '2025-2026',
    paymentDate: issueDate,
    paymentMode: 'ONLINE ERP GATEWAY',
    feeStatus,
    isCleared: feeStatus === 'CLEARED' || totalDues === 0,
    totalBaseFee,
    totalPaid,
    totalDues,
    feeBreakdown: [
      {
        head: 'Semester Tuition Fee',
        baseAmount: baseTuition,
        paidAmount: tuitionPaid,
        dueAmount: Number(feeDues.tuition || 0),
        status: Number(feeDues.tuition || 0) === 0 ? 'PAID' : 'DUE',
      },
      {
        head: 'Laboratory & Computer Facility Fee',
        baseAmount: baseLab,
        paidAmount: labPaid,
        dueAmount: Number(feeDues.lab || 0),
        status: Number(feeDues.lab || 0) === 0 ? 'PAID' : 'DUE',
      },
      {
        head: 'Library & Learning Resources Fee',
        baseAmount: baseLibrary,
        paidAmount: libraryPaid,
        dueAmount: Number(feeDues.library || 0),
        status: Number(feeDues.library || 0) === 0 ? 'PAID' : 'DUE',
      },
      {
        head: 'Hostel & Residential Accommodation Fee',
        baseAmount: baseHostel,
        paidAmount: hostelPaid,
        dueAmount: Number(feeDues.hostel || 0),
        status: Number(feeDues.hostel || 0) === 0 ? 'PAID' : 'DUE',
      },
      {
        head: 'Extracurricular & Activity Fee',
        baseAmount: baseExtracurricular,
        paidAmount: extracurricularPaid,
        dueAmount: Number(feeDues.extracurricular || 0),
        status: Number(feeDues.extracurricular || 0) === 0 ? 'PAID' : 'DUE',
      },
      {
        head: feeDues.miscReason ? `Miscellaneous Fees (${feeDues.miscReason})` : 'Miscellaneous Fees',
        baseAmount: baseMisc,
        paidAmount: miscPaid,
        dueAmount: Number(feeDues.misc || 0),
        status: Number(feeDues.misc || 0) === 0 ? 'PAID' : 'DUE',
      },
    ],
  };
};

const getStudentReceipts = async (studentUserId) => {
  const user = await User.findById(studentUserId)
    .populate('courseId', 'name code')
    .populate('branchId', 'name code');

  if (!user) {
    throw new AppError('Student account not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  const receipt = buildReceiptForStudent(user);
  return receipt ? [receipt] : [];
};

const getReceiptById = async (receiptId, actor) => {
  let targetUser;

  if (actor.role === ROLES.STUDENT) {
    targetUser = await User.findById(actor.id)
      .populate('courseId', 'name code')
      .populate('branchId', 'name code');
  } else {
    // For ADMIN / HOD, locate the student whose receipt matches receiptId
    const students = await User.find({ role: ROLES.STUDENT })
      .populate('courseId', 'name code')
      .populate({
        path: 'branchId',
        select: 'name code hostingDepartmentId departmentId',
      });

    targetUser = students.find((s) => {
      const r = buildReceiptForStudent(s);
      return r && r.receiptId === receiptId;
    });

    if (targetUser && actor.role === ROLES.HOD) {
      const { assertHODDeptBound } = require('../utils/privilegeGuard');
      const studentDeptId =
        targetUser.departmentId ||
        targetUser.branchId?.hostingDepartmentId ||
        targetUser.branchId?.departmentId;
      assertHODDeptBound(actor, studentDeptId);
    }
  }

  if (!targetUser) {
    throw new AppError('Student record not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  const receipt = buildReceiptForStudent(targetUser);

  if (!receipt) {
    throw new AppError('Fee receipt not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  // Security guard: Student can only view their own receipt
  if (actor.role === 'STUDENT' && String(receipt.studentId) !== String(actor.id)) {
    throw new AppError('Access forbidden to this fee receipt.', 403, ERROR_CODES.FORBIDDEN);
  }

  return receipt;
};

const payStudentFee = async (actor) => {
  const user = await User.findById(actor.id);
  if (!user) {
    throw new AppError('Student account not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  const feeDues = user.feeDues || { tuition: 0, hostel: 0, library: 0, lab: 0, extracurricular: 0, misc: 0, miscReason: '' };
  const totalDues =
    Number(feeDues.tuition || 0) +
    Number(feeDues.hostel || 0) +
    Number(feeDues.library || 0) +
    Number(feeDues.lab || 0) +
    Number(feeDues.extracurricular || 0) +
    Number(feeDues.misc || 0);

  if (totalDues === 0 && user.feeStatus === 'CLEARED') {
    throw new AppError('No outstanding fee dues to pay.', 400, ERROR_CODES.BAD_REQUEST);
  }

  user.feeDues = { tuition: 0, hostel: 0, library: 0, lab: 0, extracurricular: 0, misc: 0, miscReason: '' };
  user.feeStatus = 'CLEARED';
  user.noDuesIssuedAt = new Date();

  await user.save();

  try {
    const { createNotification } = require('./notificationService');
    await createNotification({
      recipientId: user._id,
      title: '💳 Online Fee Payment Successful',
      message: `Your semester fee payment of ₹${totalDues.toLocaleString('en-IN')} has been processed successfully. Official clearance receipt generated.`,
      category: 'FEE_PAYMENT',
      link: '/student/fees',
      senderId: user._id,
    });
  } catch (err) {
    // Non-blocking notification error
  }

  const updatedUser = await User.findById(user._id)
    .populate('courseId', 'name code')
    .populate('branchId', 'name code');

  return buildReceiptForStudent(updatedUser);
};

const generateBulkFees = async (criteria, actor) => {
  const { departmentId, branchId, semester, customFees } = criteria;
  const filter = { role: ROLES.STUDENT, status: 'ACTIVE' };

  if (branchId) {
    filter.branchId = branchId;
  } else if (departmentId) {
    const hostedBranches = await Branch.find({
      $or: [{ hostingDepartmentId: departmentId }, { departmentId: departmentId }],
    }).select('_id');
    const hostedBranchIds = hostedBranches.map((b) => b._id);
    filter.$or = [
      { departmentId },
      { branchId: { $in: hostedBranchIds } },
    ];
  }

  if (semester) {
    filter.semester = semester;
  }

  const users = await User.find(filter);
  if (users.length === 0) {
    throw new AppError('No active students found matching the criteria.', 404, ERROR_CODES.NOT_FOUND);
  }

  const baseTuition = customFees?.tuition !== undefined ? Number(customFees.tuition) : 45000;
  const baseLab = customFees?.lab !== undefined ? Number(customFees.lab) : 8500;
  const baseLibrary = customFees?.library !== undefined ? Number(customFees.library) : 3000;
  const baseHostel = customFees?.hostel !== undefined ? Number(customFees.hostel) : 6500;
  const baseExtracurricular = customFees?.extracurricular !== undefined ? Number(customFees.extracurricular) : 2000;
  const baseMisc = customFees?.misc !== undefined ? Number(customFees.misc) : 0;
  const baseMiscReason = customFees?.miscReason || '';

  const totalFeeAssigned = baseTuition + baseLab + baseLibrary + baseHostel + baseExtracurricular + baseMisc;

  // We could use updateMany, but iterating allows us to trigger notifications
  // or pre-save hooks if necessary. Given the scale, updateMany might be safer, 
  // but let's do bulk write for performance while keeping the logic.
  
  const bulkOps = users.map(user => {
    return {
      updateOne: {
        filter: { _id: user._id },
        update: {
          $set: {
            feeStatus: totalFeeAssigned === 0 ? 'CLEARED' : 'PENDING',
            noDuesIssuedAt: totalFeeAssigned === 0 ? new Date() : null,
            feeDues: {
              tuition: baseTuition,
              lab: baseLab,
              library: baseLibrary,
              hostel: baseHostel,
              extracurricular: baseExtracurricular,
              misc: baseMisc,
              miscReason: baseMiscReason,
            },
          },
        },
      },
    };
  });

  await User.bulkWrite(bulkOps);

  try {
    // We notify the first 50 to avoid spamming the DB in one go for thousands, 
    // or we can insert notifications in bulk. Let's do bulk notifications.
    const notifications = users.map(user => ({
      recipientId: user._id,
      title: '📢 Semester Fee Dues Generated',
      message: `Your semester fees (₹${totalFeeAssigned.toLocaleString('en-IN')}) have been generated. Please clear them via the fees portal to generate your hall ticket.`,
      category: 'FEE_PAYMENT',
      link: '/student/fees',
      senderId: actor.id,
    }));
    
    // Import Notification model directly to do a bulk insert
    const Notification = require('../models/Notification');
    await Notification.insertMany(notifications, { ordered: false });
  } catch (err) {
    // Non-blocking notification error
  }

  return {
    matchedCount: users.length,
    modifiedCount: users.length,
    message: `Successfully generated fees for ${users.length} student(s).`,
  };
};

const sendFeeDueReminders = async (criteria, actor) => {
  const { studentId, departmentId, branchId, semester, title, customMessage } = criteria;
  const Notification = require('../models/Notification');

  // Case 1: Targeted individual student
  if (studentId) {
    const student = await User.findOne({ _id: studentId, role: ROLES.STUDENT })
      .populate('courseId', 'name code')
      .populate({
        path: 'branchId',
        select: 'name code hostingDepartmentId departmentId',
      });

    if (!student) {
      throw new AppError('Student account not found.', 404, ERROR_CODES.NOT_FOUND);
    }

    if (actor.role === ROLES.HOD) {
      const { assertHODDeptBound } = require('../utils/privilegeGuard');
      const studentDeptId =
        student.departmentId ||
        student.branchId?.hostingDepartmentId ||
        student.branchId?.departmentId;
      assertHODDeptBound(actor, studentDeptId);
    }

    const feeDues = student.feeDues || {};
    const totalDues =
      Number(feeDues.tuition || 0) +
      Number(feeDues.hostel || 0) +
      Number(feeDues.library || 0) +
      Number(feeDues.lab || 0) +
      Number(feeDues.extracurricular || 0) +
      Number(feeDues.misc || 0);

    const reminderTitle = title?.trim() || '⚠️ Urgent: Semester Fee Due Reminder';
    const reminderMsg =
      customMessage?.trim() ||
      `Dear ${student.name}, you have an outstanding fee balance of ₹${totalDues.toLocaleString('en-IN')}. Please clear your dues promptly on the student portal to prevent hall ticket withholding or examination delays.`;

    await Notification.create({
      recipientId: student._id,
      title: reminderTitle,
      message: reminderMsg,
      category: 'FEE_PAYMENT',
      link: '/student/fees',
      senderId: actor.id,
      metadata: { totalDues, feeStatus: student.feeStatus },
    });

    return {
      remindedCount: 1,
      message: `Fee due reminder sent to ${student.name}.`,
    };
  }

  // Case 2: Broadcast / Scoped cohort
  const filter = {
    role: ROLES.STUDENT,
    status: 'ACTIVE',
    $or: [
      { feeStatus: { $in: ['PENDING', 'OVERDUE'] } },
      { 'feeDues.tuition': { $gt: 0 } },
      { 'feeDues.hostel': { $gt: 0 } },
      { 'feeDues.library': { $gt: 0 } },
      { 'feeDues.lab': { $gt: 0 } },
      { 'feeDues.extracurricular': { $gt: 0 } },
      { 'feeDues.misc': { $gt: 0 } },
    ],
  };

  if (actor.role === ROLES.HOD) {
    const hodDeptId = actor.departmentId;
    const hostedBranches = await Branch.find({
      $or: [{ hostingDepartmentId: hodDeptId }, { departmentId: hodDeptId }],
    }).select('_id');
    const hostedBranchIds = hostedBranches.map((b) => b._id);
    filter.$and = [
      {
        $or: [
          { departmentId: hodDeptId },
          { branchId: { $in: hostedBranchIds } },
        ],
      },
    ];
  } else if (branchId) {
    filter.branchId = branchId;
  } else if (departmentId) {
    const hostedBranches = await Branch.find({
      $or: [{ hostingDepartmentId: departmentId }, { departmentId }],
    }).select('_id');
    const hostedBranchIds = hostedBranches.map((b) => b._id);
    filter.$and = [
      {
        $or: [
          { departmentId },
          { branchId: { $in: hostedBranchIds } },
        ],
      },
    ];
  }

  if (semester) {
    filter.semester = semester;
  }

  const defaulters = await User.find(filter).select('_id name email feeDues feeStatus');
  if (defaulters.length === 0) {
    return {
      remindedCount: 0,
      message: 'No students with pending or overdue fees found matching criteria.',
    };
  }

  const notifications = defaulters.map((user) => {
    const feeDues = user.feeDues || {};
    const totalDues =
      Number(feeDues.tuition || 0) +
      Number(feeDues.hostel || 0) +
      Number(feeDues.library || 0) +
      Number(feeDues.lab || 0) +
      Number(feeDues.extracurricular || 0) +
      Number(feeDues.misc || 0);

    const reminderTitle = title?.trim() || '⚠️ Urgent: Semester Fee Due Reminder';
    const reminderMsg =
      customMessage?.trim() ||
      `Dear ${user.name}, you have an outstanding fee balance of ₹${totalDues.toLocaleString('en-IN')}. Please clear your dues on the student fees portal to ensure exam hall ticket clearance.`;

    return {
      recipientId: user._id,
      title: reminderTitle,
      message: reminderMsg,
      category: 'FEE_PAYMENT',
      link: '/student/fees',
      senderId: actor.id,
      metadata: { totalDues, feeStatus: user.feeStatus },
    };
  });

  await Notification.insertMany(notifications, { ordered: false });

  return {
    remindedCount: defaulters.length,
    message: `Successfully sent fee due reminders to ${defaulters.length} student(s).`,
  };
};

module.exports = {
  getStudentReceipts,
  getReceiptById,
  payStudentFee,
  generateBulkFees,
  sendFeeDueReminders,
};
