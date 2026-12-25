const express = require('express');
const router = express.Router();
const {
    getStats,
    getCompanies,
    approveCompany,
    rejectCompany,
    getUsers,
    toggleVerifyUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);
router.use(authorize('Admin', 'Super Admin'));

router.get('/stats', getStats);
router.get('/companies', getCompanies);
router.patch('/companies/:id/approve', approveCompany);
router.patch('/companies/:id/reject', rejectCompany);
router.get('/users', getUsers);
router.patch('/users/:id/verify', toggleVerifyUser);

module.exports = router;