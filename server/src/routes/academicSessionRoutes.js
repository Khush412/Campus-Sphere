const express = require('express');
const academicSessionController = require('../controllers/academicSessionController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');
const asyncHandler = require('../middlewares/asyncHandler');
const ROLES = require('../constants/roles');

const router = express.Router();


const adminGuard = [
  authMiddleware,
  roleMiddleware(ROLES.SUPER_ADMIN, ROLES.COLLEGE_ADMIN),
];

const authGuard = [authMiddleware];

// Public/Shared active session lookup (Any authenticated user)
router.get('/active', authGuard, asyncHandler(academicSessionController.getActiveSession));

// Session listing (Admins)
router.get('/', adminGuard, asyncHandler(academicSessionController.getSessions));

// Admin configuration changes
router.post('/', adminGuard, asyncHandler(academicSessionController.createSession));
router.put('/:id', adminGuard, asyncHandler(academicSessionController.updateSession));
router.put('/:id/activate', adminGuard, asyncHandler(academicSessionController.activateSession));
router.delete('/:id', adminGuard, asyncHandler(academicSessionController.deleteSession));

module.exports = router;
