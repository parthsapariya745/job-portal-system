const AdminService = require('../services/adminService');
const catchAsync = require('../utils/catchAsync');

const getStats = catchAsync(async (req, res) => {
    const stats = await AdminService.getDashboardStats();
    res.status(200).json({
        status: 'success',
        data: stats
    });
});

const getCompanies = catchAsync(async (req, res) => {
    const companies = await AdminService.getAllCompanies();
    res.status(200).json({
        status: 'success',
        data: { companies }
    });
});

const approveCompany = catchAsync(async (req, res) => {
    const company = await AdminService.approveCompany(req.params.id);
    res.status(200).json({
        status: 'success',
        data: { company }
    });
});

const rejectCompany = catchAsync(async (req, res) => {
    const company = await AdminService.rejectCompany(req.params.id);
    res.status(200).json({
        status: 'success',
        data: { company }
    });
});

const getUsers = catchAsync(async (req, res) => {
    const users = await AdminService.getAllUsers();
    res.status(200).json({
        status: 'success',
        data: { users }
    });
});

const toggleVerifyUser = catchAsync(async (req, res) => {
    const user = await AdminService.verifyUser(req.params.id);
    res.status(200).json({
        status: 'success',
        data: { user }
    });
});

module.exports = {
    getStats,
    getCompanies,
    approveCompany,
    rejectCompany,
    getUsers,
    toggleVerifyUser
};
