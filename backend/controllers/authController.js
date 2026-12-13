const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const data = await authService.registerUser(req.body);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data,
  });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.loginUser(req.body);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user._id);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

module.exports = {
  register,
  login,
  getMe,
};
