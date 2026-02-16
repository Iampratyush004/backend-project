const User = require('../models/User');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');

// GET /api/v1/admin/users
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find().select('-password').skip(skip).limit(limitNum).sort({ createdAt: -1 }),
      User.countDocuments(),
    ]);

    ApiResponse.paginated(res, users, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(ApiError.notFound('User not found.'));
    }

    if (user._id.toString() === req.user._id.toString()) {
      return next(ApiError.badRequest('You cannot delete your own account from admin panel.'));
    }

    await Task.deleteMany({ createdBy: user._id });
    await User.findByIdAndDelete(req.params.id);

    ApiResponse.success(res, null, 'User and associated tasks deleted successfully.');
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, deleteUser };
