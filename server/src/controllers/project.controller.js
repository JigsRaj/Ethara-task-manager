const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');

const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.validatedBody;
    const userId = req.user.id;

    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: userId,
        members: {
          create: { userId, role: 'ADMIN' },
        },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { tasks: true } },
      },
    });

    return success(res, project, 'Project created', 201);
  } catch (err) {
    next(err);
  }
};

const listProjects = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const projects = await prisma.project.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        _count: { select: { tasks: true } },
        tasks: {
          select: { status: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return success(res, projects, 'Projects fetched');
  } catch (err) {
    next(err);
  }
};

const getProject = async (req, res, next) => {
  try {
    const { id } = req.params;

    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true, role: true } } },
        },
        _count: { select: { tasks: true } },
      },
    });

    if (!project) {
      return error(res, 'Project not found', 404);
    }

    return success(res, project, 'Project fetched');
  } catch (err) {
    next(err);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description } = req.validatedBody;

    const project = await prisma.project.update({
      where: { id },
      data: { name, description },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });

    return success(res, project, 'Project updated');
  } catch (err) {
    next(err);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.project.delete({ where: { id } });
    return success(res, null, 'Project deleted');
  } catch (err) {
    next(err);
  }
};

const addMember = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { email, role } = req.validatedBody;

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return error(res, 'User not found with this email', 404);
    }

    const existing = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId: user.id } },
    });

    if (existing) {
      return error(res, 'User is already a member of this project', 409);
    }

    const member = await prisma.projectMember.create({
      data: { projectId, userId: user.id, role: role || 'MEMBER' },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return success(res, member, 'Member added', 201);
  } catch (err) {
    next(err);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const { id: projectId, uid: userId } = req.params;

    // Cannot remove the owner
    const project = await prisma.project.findUnique({ where: { id: projectId } });
    if (project.ownerId === userId) {
      return error(res, 'Cannot remove the project owner', 400);
    }

    await prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });

    return success(res, null, 'Member removed');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createProject,
  listProjects,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
