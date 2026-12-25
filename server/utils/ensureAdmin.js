const User = require('../models/User');

/**
 * Ensures the admin account defined by ADMIN_EMAIL and ADMIN_PASSWORD exists
 * and stays in sync with environment variables.
 */
const ensureAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    return;
  }

  try {
    let admin = await User.findOne({ email }).select('+password');

    if (!admin) {
      await User.create({
        name: process.env.ADMIN_NAME || 'System Admin',
        email,
        password,
        role: 'Admin',
        userType: 'Educated',
        isVerified: true,
      });
      console.log(`Admin user created from env (${email})`);
      return;
    }

    let changed = false;
    if (!['Admin', 'Super Admin'].includes(admin.role)) {
      admin.role = 'Admin';
      changed = true;
    }
    if (!admin.userType) {
      admin.userType = 'Educated';
      changed = true;
    }
    if (!admin.isVerified) {
      admin.isVerified = true;
      changed = true;
    }
    const passwordMatches = await admin.matchPassword(password);
    if (!passwordMatches) {
      admin.password = password;
      changed = true;
    }

    if (changed) {
      await admin.save();
      console.log(`Admin user synced`);
    }
  } catch (error) {
    console.error('Failed to sync admin user from env:', error.message);
  }
};

module.exports = ensureAdmin;
