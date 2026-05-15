const prisma = require('../utils/prisma');
const { success } = require('../utils/response');

const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const now = new Date();

    // Get all project IDs this user is a member of
    const memberships = await prisma.projectMember.findMany({
      where: { userId },
      select: { projectId: true, role: true },
    });
    const projectIds = memberships.map((m) => m.projectId);

    // My assigned tasks
    const myTasks = await prisma.task.findMany({
      where: { assigneeId: userId, projectId: { in: projectIds } },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { dueDate: 'asc' },
      take: 10,
    });

    // Overdue tasks (in my projects)
    const overdueTasks = await prisma.task.findMany({
      where: {
        projectId: { in: projectIds },
        dueDate: { lt: now },
        status: { not: 'DONE' },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { dueDate: 'asc' },
      take: 10,
    });

    // Tasks by status (in my projects)
    const tasksByStatus = await prisma.task.groupBy({
      by: ['status'],
      where: { projectId: { in: projectIds } },
      _count: { id: true },
    });

    const statusCounts = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    tasksByStatus.forEach((s) => {
      statusCounts[s.status] = s._count.id;
    });

    // Total tasks assigned to me
    const myTaskCount = await prisma.task.count({
      where: { assigneeId: userId },
    });

    // Recent activity (recently updated tasks in my projects)
    const recentActivity = await prisma.task.findMany({
      where: { projectId: { in: projectIds } },
      include: {
        project: { select: { id: true, name: true } },
        assignee: { select: { id: true, name: true } },
        createdBy: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
      take: 8,
    });

    // My projects summary
    const projects = await prisma.project.findMany({
      where: { id: { in: projectIds } },
      include: {
        _count: { select: { tasks: true, members: true } },
        tasks: { select: { status: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return success(res, {
      myTasks,
      overdueTasks,
      statusCounts,
      myTaskCount,
      recentActivity,
      projects,
      totalOverdue: overdueTasks.length,
    }, 'Dashboard data fetched');
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboard };
