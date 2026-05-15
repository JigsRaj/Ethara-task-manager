const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');

const getMe = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return success(res, user, 'Profile fetched');
  } catch (err) {
    next(err);
  }
};

const listUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
      orderBy: { name: 'asc' },
    });
    return success(res, users, 'Users fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { getMe, listUsers };
