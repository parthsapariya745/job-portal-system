const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const SupportRequest = require('../models/SupportRequest');
const AppError = require('../utils/AppError');

class AdminService {
    async getDashboardStats() {
        const [users, companies, jobs, pendingCompanies, applications, supportRequests] = await Promise.all([
            User.countDocuments(),
            Company.countDocuments(),
            Job.countDocuments(),
            Company.countDocuments({ isVerified: false }),
            Application.countDocuments(),
            SupportRequest.countDocuments(),
        ]);

        return { users, companies, jobs, pendingCompanies, applications, supportRequests };
    }

    async getAllCompanies() {
        return Company.find()
            .populate('owner', 'name email')
            .sort({ createdAt: -1 });
    }

    async approveCompany(companyId) {
        const company = await Company.findByIdAndUpdate(
            companyId,
            { isVerified: true, isActive: true },
            { new: true }
        );
        if (!company) throw new AppError('Company not found', 404);
        return company;
    }

    async rejectCompany(companyId) {
        const company = await Company.findByIdAndUpdate(
            companyId,
            { isVerified: false, isActive: false },
            { new: true }
        );
        if (!company) throw new AppError('Company not found', 404);
        return company;
    }

    async getAllUsers() {
        return User.find()
            .select('-password')
            .sort({ createdAt: -1 });
    }

    async verifyUser(userId) {
        const user = await User.findById(userId).select('-password');
        if (!user) throw new AppError('User not found', 404);
        user.isVerified = !user.isVerified;
        await user.save({ validateBeforeSave: false });
        return user;
    }
}

module.exports = new AdminService();