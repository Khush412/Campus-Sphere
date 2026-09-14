const express = require('express');
const documentController = require('../controllers/documentController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const validate = require('../middlewares/validate');
const { createDocumentRequestSchema } = require('../validators/documentValidator');
const ROLES = require('../constants/roles');

const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const router = express.Router();

router.use(authMiddleware);

// Department Document Vault endpoints
router.post(
  '/vault',
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN, ROLES.HOD),
  upload.single('file'),
  documentController.createVaultDocument
);

router.get(
  '/vault',
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN, ROLES.HOD, ROLES.FACULTY),
  documentController.getVaultDocuments
);

router.delete(
  '/vault/:id',
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN, ROLES.HOD),
  documentController.deleteVaultDocument
);

// Student Document Request endpoints
router.post(
  '/',
  roleMiddleware(ROLES.STUDENT),
  validate(createDocumentRequestSchema),
  documentController.createDocumentRequest
);

router.get(
  '/',
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN, ROLES.HOD, ROLES.STUDENT),
  documentController.getDocumentRequests
);

router.patch(
  '/:id/status',
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN, ROLES.HOD),
  documentController.updateDocumentStatus
);

module.exports = router;
