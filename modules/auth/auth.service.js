const bcrypt = require("bcrypt");
const Boom = require("@hapi/boom");
const jwt = require("jsonwebtoken");

// Services
const userService = require("../user/user.service");
const otpService = require("../otp/otp.service");
const workspaceService = require("../workspace/workspace.service");

// Repositories
const userRepository = require("../user/user.repository");
const workspaceRepository = require("../workspace/workspace.repository");

// Validations
const joi = require("../../config/joi");
const joiSchema = require("./auth.schema");
const authValidation = require("./auth.validation");
const userValidation = require("../user/user.validation");

// Environment Variables
const env = require("../../config/env");

// Common
const { MESSAGE: message, PERMISSIONS, PLATFORM_ROLES, WORKSPACE_ROLES } = require("../../common/constants");
const formatters = require("../../common/formatters");

// Helpers
const emailHelpers = require("../../common/helpers/emailHelpers");

exports.signup = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.signup);

  await userValidation.throwErrorIfUserEmailExists(validatedPayload.email);

  validatedPayload.platformRole = PLATFORM_ROLES.USER;

  const user = await userService.createUser(validatedPayload);

  const workspacePayload = {
    members: [
      {
        user: user._id,
        role: WORKSPACE_ROLES.OWNER,
        assignedAt: new Date(),
      },
    ],
  };
  await workspaceService.createWorkspace(workspacePayload);

  // const otp = await otpService.createOtp({ key: `${user._id}:otp` });

  // const smtp = {
  //   host: env.SMTP.HOST,
  //   port: env.SMTP.PORT,
  //   user: env.SMTP.USER,
  //   pass: env.SMTP.PASSWORD,
  // };

  // const emailMessage = {
  //   to: user.email,
  //   from: smtp.user,
  //   subject: "Email Verification",
  //   html: `<p>Dear ${user.name},</p>
  //          <p>Thank you for signing up. Please use the following OTP to verify your email address:</p>
  //          <h2>${otp}</h2>
  //          <p>Best regards,<br>Fleet 360 Team</p>`,
  //   cc: [],
  //   bcc: [],
  //   priority: "high",
  //   headers: {
  //     Importance: "high",
  //     Priority: "urgent",
  //     "X-Priority": "1",
  //     "X-MSMail-Priority": "High",
  //   },
  //   messageId: `<${Date.now()}-${user._id}-@${smtp.host}>`,
  //   date: new Date(),
  // };

  // await emailHelpers.sendMail(emailMessage, smtp);

  const userData = user.toObject();
  delete userData.password;

  const workspaces = await workspaceRepository.getWorkspacesByUserId(user._id);

  userData.workspaces = (workspaces || []).map((workspace) => {
    const member = workspace.members.find((member) => String(member.user?._id || member.user) === String(user._id));

    return {
      slug: workspace.slug || "",
      title: workspace.title || "",
      color: workspace.color || "",
      status: workspace.status || "",
      role: member?.role || "",
      permissions: formatters.formatPermissions(PERMISSIONS[member?.role?.toUpperCase()]) || [],
    };
  });

  // Tokens
  const accessToken = `Bearer ${jwt.sign({ id: user._id }, env.JWT.ACCESS_TOKEN_SECRET, { expiresIn: env.JWT.ACCESS_TOKEN_EXPIRES_IN })}`;
  const refreshToken = `Bearer ${jwt.sign({ id: user._id }, env.JWT.REFRESH_TOKEN_SECRET, { expiresIn: env.JWT.REFRESH_TOKEN_EXPIRES_IN })}`;

  return { user: userData, accessToken, refreshToken };
};

exports.verifyEmail = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.verifyEmail);

  await authValidation.throwErrorIfUserEmailIsVerified(validatedPayload.id);

  const otpPayload = {
    key: `${validatedPayload.id}:otp`,
    otp: validatedPayload.otp,
  };

  await otpService.verifyOtp(otpPayload);

  const updatePayload = { id: validatedPayload.id, isEmailVerified: true, emailVerifiedAt: new Date() };

  const user = await userService.updateUser(updatePayload);

  const response = user.toObject ? user.toObject() : { ...user };

  if (response.platformRole !== PLATFORM_ROLES.SUPER_ADMIN) {
    const workspace = await authValidation.throwErrorIfAnyUserWorkspaceDoesNotExist(response._id);

    response.slug = workspace.slug;
  }

  return response;
};

exports.resendOtp = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.resendOtp);

  const user = await userValidation.throwErrorIfUserDoesNotExist(validatedPayload.id);

  await authValidation.throwErrorIfUserEmailIsVerified(validatedPayload.id);

  const otp = await otpService.resendOtp({ key: `${user._id}:otp` });

  const smtp = {
    host: env.SMTP.HOST,
    port: env.SMTP.PORT,
    user: env.SMTP.USER,
    pass: env.SMTP.PASSWORD,
  };

  const emailMessage = {
    to: user.email,
    from: smtp.user,
    subject: "Email Verification",
    html: `<p>Dear ${user.name},</p>
           <p>Thank you for signing up. Please use the following OTP to verify your email address:</p>
           <h2>${otp}</h2>
           <p>Best regards,<br>Fleet 360 Team</p>`,
    cc: [],
    bcc: [],
    priority: "high",
    headers: {
      Importance: "high",
      Priority: "urgent",
      "X-Priority": "1",
      "X-MSMail-Priority": "High",
    },
    messageId: `<${Date.now()}-${user._id}-@${smtp.host}>`,
    date: new Date(),
  };

  await emailHelpers.sendMail(emailMessage, smtp);

  return {
    success: true,
    message: "Otp sent successfully",
  };
};

exports.login = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.login);

  const user = await authValidation.throwErrorIfUserEmailDoesNotExist(validatedPayload.email);

  authValidation.throwErrorIfUserIsInactive(user);
  await authValidation.throwErrorIfPasswordIncorrect(validatedPayload.password, user.password);

  const { _id, ...userPayload } = user.toObject();
  userPayload.id = user._id;

  if (user.platformRole !== PLATFORM_ROLES.SUPER_ADMIN) {
    const workspaces = await workspaceRepository.getWorkspacesByUserId(user._id);

    userPayload.workspaces = (workspaces || []).map((workspace) => {
      const member = workspace.members.find((member) => String(member.user._id) === String(userPayload.id));

      return {
        slug: workspace.slug || "",
        title: workspace.title || "",
        color: workspace.color || "",
        status: workspace.status || "",
        role: member?.role || "",
        permissions: formatters.formatPermissions(PERMISSIONS[member?.role.toUpperCase()]) || [],
      };
    });
  }

  // Tokens
  const accessToken = `Bearer ${jwt.sign({ id: user._id }, env.JWT.ACCESS_TOKEN_SECRET, { expiresIn: env.JWT.ACCESS_TOKEN_EXPIRES_IN })}`;
  const refreshToken = `Bearer ${jwt.sign({ id: user._id }, env.JWT.REFRESH_TOKEN_SECRET, { expiresIn: env.JWT.REFRESH_TOKEN_EXPIRES_IN })}`;

  return { user: userPayload, accessToken, refreshToken };
};

exports.refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw Boom.unauthorized(message.error.auth.unauthorized);
  }

  const decoded = jwt.verify(refreshToken, env.JWT.REFRESH_TOKEN_SECRET);

  const user = await userValidation.throwErrorIfUserDoesNotExist(decoded.id);

  authValidation.throwErrorIfUserIsInactive(user);

  const accessToken = `Bearer ${jwt.sign({ id: user._id }, env.JWT.ACCESS_TOKEN_SECRET, { expiresIn: env.JWT.ACCESS_TOKEN_EXPIRES_IN })}`;

  return { accessToken };
};

exports.changePassword = async (payload) => {
  const validatedPayload = joi.validate(payload, joiSchema.changePassword);

  const userPassword = await userRepository.getUserPasswordById(validatedPayload.id);

  await authValidation.throwErrorIfPasswordIncorrect(validatedPayload.oldPassword, userPassword);

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(validatedPayload.newPassword, salt);

  const updatePayload = { password: hashedPassword };

  return userRepository.updateUserById(validatedPayload.id, updatePayload);
};
