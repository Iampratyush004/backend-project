const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const config = require('../config/env');

const sendTokenResponse = (res, user, statusCode = 200) => {
  const accessToken = generateAccessToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  const cookieOptions = {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'strict',
    maxAge: 15 * 60 * 1000,
  };

  res.cookie('accessToken', accessToken, cookieOptions);
  res.cookie('refreshToken', refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'Registration successful' : 'Login successful',
    data: {
      user: user.toJSON(),
      accessToken,
      refreshToken,
    },
  });
};

// POST /api/v1/auth/register
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(ApiError.badRequest('A user with this email already exists.'));
    }

    const user = await User.create({ name, email, password });
    sendTokenResponse(res, user, 201);
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/auth/login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(ApiError.unauthorized('Invalid email or password.'));
    }

    const isPasswordMatch = await user.comparePassword(password);
    if (!isPasswordMatch) {
      return next(ApiError.unauthorized('Invalid email or password.'));
    }

    sendTokenResponse(res, user);
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/auth/me
const getMe = async (req, res, next) => {
  try {
    ApiResponse.success(res, { user: req.user });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/auth/refresh
const refreshAccessToken = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    if (!token) {
      return next(ApiError.unauthorized('No refresh token provided.'));
    }

    const decoded = verifyRefreshToken(token);
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(ApiError.unauthorized('User not found.'));
    }

    sendTokenResponse(res, user);
  } catch (error) {
    next(ApiError.unauthorized('Invalid refresh token.'));
  }
};

// POST /api/v1/auth/logout
const logout = (req, res) => {
  res.cookie('accessToken', '', { maxAge: 0, httpOnly: true });
  res.cookie('refreshToken', '', { maxAge: 0, httpOnly: true });
  ApiResponse.success(res, null, 'Logged out successfully');
};

module.exports = { register, login, getMe, refreshAccessToken, logout };
