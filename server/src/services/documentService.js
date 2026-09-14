const DocumentRequest = require('../models/DocumentRequest');
const { assertHODDeptBound } = require('../utils/privilegeGuard');
const AppError = require('../utils/AppError');
const ERROR_CODES = require('../constants/errorCodes');
const ROLES = require('../constants/roles');
const { logAuditEvent } = require('../utils/auditLogger');
const paginate = require('../utils/paginate');

const createDocumentRequest = async (docData, actor) => {
  const { documentType, purpose, addressedTo, urgency } = docData;

  let departmentId = actor.departmentId;
  if (!departmentId && actor.branchId) {
    const Branch = require('../models/Branch');
    const branch = await Branch.findById(actor.branchId).select('hostingDepartmentId departmentId');
    departmentId = branch?.hostingDepartmentId || branch?.departmentId;
  }
  if (!departmentId) {
    const Department = require('../models/Department');
    const firstDept = await Department.findOne().select('_id');
    departmentId = firstDept?._id;
  }

  const doc = await DocumentRequest.create({
    studentId: actor.id,
    departmentId,
    documentType,
    purpose,
    addressedTo: addressedTo || null,
    urgency: urgency || 'NORMAL',
  });

  return doc;
};

const getDocumentRequests = async (queryOptions, actor) => {
  const { departmentId, studentId, status, urgency, slaBreached } = queryOptions;
  const filters = {};

  if (departmentId) {
    filters.departmentId = departmentId;
  }
  if (studentId) {
    filters.studentId = studentId;
  }
  if (status) {
    filters.status = status;
  }
  if (urgency) {
    filters.urgency = urgency;
  }
  if (slaBreached !== undefined) {
    filters.slaBreached = slaBreached === 'true' || slaBreached === true;
  }

  // Enforce HOD & Student boundaries
  if (actor.role === ROLES.HOD) {
    filters.departmentId = actor.departmentId;
  } else if (actor.role === ROLES.STUDENT) {
    filters.studentId = actor.id;
  }

  // Auto mark SLA breaches
  await DocumentRequest.updateMany(
    { slaDeadline: { $lt: new Date() }, slaBreached: false, status: { $nin: ['PROCESSED', 'REJECTED', 'READY_FOR_PICKUP'] } },
    { $set: { slaBreached: true } }
  );

  return await paginate(DocumentRequest, filters, {
    ...queryOptions,
    populate: [
      { path: 'studentId', select: 'name email semester branchId' },
      { path: 'processedBy', select: 'name' }
    ],
    sort: { urgency: -1, slaDeadline: 1 }
  });
};

const updateDocumentStatus = async (id, statusData, actor, req) => {
  const { status, rejectionReason, processingNotes, documentRef } = statusData;

  const doc = await DocumentRequest.findById(id);
  if (!doc) {
    throw new AppError('Document request not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  // Enforce HOD department boundaries
  assertHODDeptBound(actor, doc.departmentId);

  const before = { status: doc.status };

  doc.status = status;
  if (rejectionReason) {
    doc.rejectionReason = rejectionReason;
  }
  if (processingNotes) {
    doc.processingNotes = processingNotes;
  }
  if (documentRef) {
    doc.documentRef = documentRef;
  }
  if (status === 'PROCESSED' || status === 'READY_FOR_PICKUP') {
    doc.issueDate = new Date();
    doc.processedBy = actor.id;
    doc.processedAt = new Date();
    if (new Date() > doc.slaDeadline) {
      doc.slaBreached = true;
    }
  }

  await doc.save();

  // Audit Log
  await logAuditEvent({
    actorId: actor.id,
    action: `DOCUMENT_${status}`,
    targetId: doc._id,
    targetModel: 'DocumentRequest',
    before,
    after: { status, rejectionReason, documentRef },
    req,
  });

  // Notify student
  try {
    const { createNotification } = require('./notificationService');
    await createNotification({
      recipientId: doc.studentId,
      title: `📄 Document Request ${status.replace(/_/g, ' ')}: ${doc.documentType.replace(/_/g, ' ')}`,
      message: `Your request for ${doc.documentType.replace(/_/g, ' ')} has been marked as ${status.replace(/_/g, ' ').toLowerCase()}.${rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
      category: 'DOCUMENT',
      link: '/student/documents',
      senderId: actor.id,
      metadata: { documentId: doc._id, status },
    });
  } catch (err) {
    // Non-blocking
  }

  return doc;
};

const VaultDocument = require('../models/VaultDocument');

const createVaultDocument = async (vaultData, file, actor, req) => {
  const { title, category = 'SYLLABUS', scope = 'DEPARTMENT ONLY', description } = vaultData;

  if (!title) {
    throw new AppError('Document title is required.', 400, ERROR_CODES.VALIDATION_ERROR);
  }

  let departmentId = actor.departmentId?._id || actor.departmentId;
  if (!departmentId && vaultData.departmentId) {
    departmentId = vaultData.departmentId;
  }

  let finalUrl = '';
  let finalName = `${title.toLowerCase().replace(/\s+/g, '_')}.pdf`;
  let finalSize = '1.2 MB';

  if (file) {
    finalUrl = `/uploads/${file.filename}`;
    finalName = file.originalname;
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    finalSize = mb > 0.1 ? `${mb} MB` : `${Math.round(file.size / 1024)} KB`;
  }

  const vaultDoc = await VaultDocument.create({
    title,
    category,
    scope,
    description: description || '',
    fileName: finalName,
    fileSize: finalSize,
    fileUrl: finalUrl,
    departmentId,
    uploadedBy: actor.id,
  });

  await logAuditEvent({
    actorId: actor.id,
    action: 'VAULT_DOCUMENT_UPLOADED',
    targetId: vaultDoc._id,
    targetModel: 'VaultDocument',
    after: { title, category, scope, fileName: finalName },
    req,
  });

  return vaultDoc;
};

const getVaultDocuments = async (queryOptions, actor) => {
  const { category, scope, search } = queryOptions;
  const filters = {};

  // If HOD, scope to department or campus wide
  if (actor.role === ROLES.HOD && actor.departmentId) {
    const deptId = actor.departmentId?._id || actor.departmentId;
    filters.$or = [
      { departmentId: deptId },
      { scope: 'CAMPUS WIDE' },
    ];
  } else if (actor.role === ROLES.FACULTY && actor.departmentId) {
    const deptId = actor.departmentId?._id || actor.departmentId;
    filters.$or = [
      { departmentId: deptId, scope: { $in: ['DEPARTMENT ONLY', 'FACULTY & STAFF', 'CAMPUS WIDE'] } },
      { scope: 'CAMPUS WIDE' },
    ];
  }

  if (category && category !== 'ALL') {
    filters.category = category;
  }
  if (scope && scope !== 'ALL') {
    filters.scope = scope;
  }
  if (search) {
    filters.title = { $regex: search, $options: 'i' };
  }

  return await VaultDocument.find(filters)
    .populate('uploadedBy', 'name email role')
    .populate('departmentId', 'name code')
    .sort({ createdAt: -1 });
};

const deleteVaultDocument = async (id, actor, req) => {
  const doc = await VaultDocument.findById(id);
  if (!doc) {
    throw new AppError('Vault document not found.', 404, ERROR_CODES.NOT_FOUND);
  }

  if (actor.role === ROLES.HOD && doc.departmentId) {
    assertHODDeptBound(actor, doc.departmentId);
  }

  await VaultDocument.findByIdAndDelete(id);

  await logAuditEvent({
    actorId: actor.id,
    action: 'VAULT_DOCUMENT_DELETED',
    targetId: doc._id,
    targetModel: 'VaultDocument',
    before: { title: doc.title, fileName: doc.fileName },
    req,
  });

  return { success: true };
};

module.exports = {
  createDocumentRequest,
  getDocumentRequests,
  updateDocumentStatus,
  createVaultDocument,
  getVaultDocuments,
  deleteVaultDocument,
};
