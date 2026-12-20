import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db';
import { env } from '../config/env';
import { Admin, AuditLog, User } from '../models';

export async function initializeSuperAdmin(): Promise<void> {
  const existing = await User.findOne({ email: env.adminInitEmail.toLowerCase() });
  if (existing) {
    console.log(`[InitAdmin] Super Admin already exists: ${existing.email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(env.adminInitPassword, 12);
  const adminUser = await User.create({
    fullName: env.adminInitName,
    email: env.adminInitEmail.toLowerCase(),
    mobile: env.adminInitMobile,
    passwordHash,
    role: 'admin',
    isEmailVerified: true,
    isMobileVerified: true,
    isActive: true,
    referralCode: 'DWELADMIN',
    isSampleData: false,
  });

  await Admin.create({
    userId: adminUser._id,
    adminRole: 'super_admin',
    permissions: ['*'],
    department: 'Executive Operations',
  });

  await AuditLog.create({
    actorId: adminUser._id,
    actorRole: 'admin',
    action: 'ADMIN_INITIALIZED',
    targetCollection: 'Admins',
    targetId: String(adminUser._id),
    details: { email: adminUser.email },
  });

  console.log(`[InitAdmin] Created Super Admin: ${adminUser.email}`);
}

if (require.main === module) {
  connectDB()
    .then(() => initializeSuperAdmin())
    .then(() => disconnectDB())
    .catch((err) => {
      console.error('[InitAdmin] Failed:', err);
      process.exit(1);
    });
}
