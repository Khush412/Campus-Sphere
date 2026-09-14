const mongoose = require('mongoose');

const vaultDocumentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    category: {
      type: String,
      enum: ['SYLLABUS', 'ACCREDITATION', 'MINUTES', 'REGULATION', 'GENERAL'],
      default: 'SYLLABUS',
    },
    scope: {
      type: String,
      enum: ['DEPARTMENT ONLY', 'FACULTY & STAFF', 'CAMPUS WIDE'],
      default: 'DEPARTMENT ONLY',
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    fileName: {
      type: String,
      trim: true,
    },
    fileSize: {
      type: String,
      trim: true,
      default: '1.2 MB',
    },
    fileUrl: {
      type: String,
      trim: true,
      default: '',
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

vaultDocumentSchema.index({ departmentId: 1, category: 1 });
vaultDocumentSchema.index({ scope: 1, createdAt: -1 });

module.exports = mongoose.model('VaultDocument', vaultDocumentSchema);
