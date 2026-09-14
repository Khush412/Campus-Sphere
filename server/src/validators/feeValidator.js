const { z } = require('zod');

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const generateBulkFeesSchema = z.object({
  departmentId: z
    .string()
    .regex(objectIdRegex, 'Invalid department ID format')
    .optional()
    .or(z.literal('')),
  branchId: z
    .string()
    .regex(objectIdRegex, 'Invalid branch ID format')
    .optional()
    .or(z.literal('')),
  semester: z
    .number()
    .min(1, 'Semester must be at least 1')
    .optional(),
  customFees: z
    .object({
      tuition: z.number().min(0, 'Tuition fee cannot be negative').optional(),
      lab: z.number().min(0, 'Lab fee cannot be negative').optional(),
      library: z.number().min(0, 'Library fee cannot be negative').optional(),
      hostel: z.number().min(0, 'Hostel fee cannot be negative').optional(),
      extracurricular: z.number().min(0, 'Extracurricular fee cannot be negative').optional(),
      misc: z.number().min(0, 'Miscellaneous fee cannot be negative').optional(),
      miscReason: z.string().max(100, 'Miscellaneous reason cannot exceed 100 characters').optional(),
    })
    .optional(),
});

const sendFeeRemindersSchema = z.object({
  studentId: z
    .string()
    .regex(objectIdRegex, 'Invalid student ID format')
    .optional()
    .or(z.literal('')),
  departmentId: z
    .string()
    .regex(objectIdRegex, 'Invalid department ID format')
    .optional()
    .or(z.literal('')),
  branchId: z
    .string()
    .regex(objectIdRegex, 'Invalid branch ID format')
    .optional()
    .or(z.literal('')),
  semester: z
    .number()
    .min(1, 'Semester must be at least 1')
    .optional(),
  title: z
    .string()
    .max(120, 'Title cannot exceed 120 characters')
    .optional(),
  customMessage: z
    .string()
    .max(500, 'Custom message cannot exceed 500 characters')
    .optional(),
});

module.exports = {
  generateBulkFeesSchema,
  sendFeeRemindersSchema,
};
