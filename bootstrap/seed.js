const bcrypt = require("bcrypt");

// Models
const User = require("../modules/user/user.model");

// Constants
const { PERMISSIONS, PLATFORM_ROLES } = require("../common/constants");

// Environment Variables
const env = require("../config/env");

exports.seedSuperAdmin = async () => {
  try {
    await User.findOneAndUpdate(
      { email: env.SUPER_ADMIN.EMAIL },
      {
        $set: {
          permissions: PERMISSIONS.SUPER_ADMIN,
        },
        $setOnInsert: {
          name: env.SUPER_ADMIN.NAME,
          email: env.SUPER_ADMIN.EMAIL,
          password: await bcrypt.hash(env.SUPER_ADMIN.PASSWORD, 10),
          platformRole: PLATFORM_ROLES.SUPER_ADMIN,
          isActive: true,
          isEmailVerified: true,
          isVerifiedAt: new Date(),
        },
      },
      {
        upsert: true,
        returnDocument: "after",
      },
    );
  } catch (error) {
    console.error("Error seeding super admin:", error);

    throw error;
  }
};
