const prisma = require('../utils/prisma');
const { success, error } = require('../utils/response');

const createTask = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { title, description, status, priority, dueDate, assigneeId } = req.validatedBody;
    const createdById = req.user.id;

    // Validate assignee is a project member
    if (assigneeId) {
      const member = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: assigneeId } },
      });
      if (!member) {
        return error(res, 'Assignee must be a project member', 400);
      }
    }

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || 'TODO',
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        projectId,
        assigneeId,
        createdById,
      },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    return success(res, task, 'Task created', 201);
  } catch (err) {
    next(err);
  }
};

const listTasks = async (req, res, next) => {
  try {
    const { id: projectId } = req.params;
    const { status, priority, assigneeId, sortBy = 'createdAt', order = 'desc' } = req.query;

    const where = { projectId };
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;

    const validSortFields = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = order === 'asc' ? 'asc' : 'desc';

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { [sortField]: sortOrder },
    });

    return success(res, tasks, 'Tasks fetched');
  } catch (err) {
    next(err);
  }
};

const getTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true } },
      },
    });

    if (!task) return error(res, 'Task not found', 404);

    return success(res, task, 'Task fetched');
  } catch (err) {
    next(err);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id: projectId, taskId } = req.params;
    const { title, description, status, priority, dueDate, assigneeId } = req.validatedBody;
    const member = req.projectMember;

    const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existingTask) return error(res, 'Task not found', 404);

    // MEMBER can only update status of their own assigned tasks
    if (member.role === 'MEMBER') {
      if (existingTask.assigneeId !== req.user.id) {
        return error(res, 'You can only update tasks assigned to you', 403);
      }
    }

    // Validate new assignee is a member
    if (assigneeId) {
      const assigneeMember = await prisma.projectMember.findUnique({
        where: { projectId_userId: { projectId, userId: assigneeId } },
      });
      if (!assigneeMember) {
        return error(res, 'Assignee must be a project member', 400);
      }
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined && member.role === 'ADMIN') updateData.priority = priority;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (assigneeId !== undefined && member.role === 'ADMIN') updateData.assigneeId = assigneeId;

    const task = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    return success(res, task, 'Task updated');
  } catch (err) {
    next(err);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params;

    const task = await prisma.task.findUnique({ where: { id: taskId } });
    if (!task) return error(res, 'Task not found', 404);

    await prisma.task.delete({ where: { id: taskId } });
    return success(res, null, 'Task deleted');
  } catch (err) {
    next(err);
  }
};

module.exports = { createTask, listTasks, getTask, updateTask, deleteTask };
