import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { format, isPast } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  PageHeader, StatCard, StatusBadge, PriorityBadge, Avatar, ProgressBar,
  EmptyState, SkeletonCard, LoadingPage,
} from '../components/ui';

const fetchDashboard = async () => {
  const res = await api.get('/dashboard');
  return res.data.data;
};

const fetchAllUsers = async () => {
  const res = await api.get('/users');
  return res.data.data;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: fetchDashboard });

  const { data: allUsers } = useQuery({
    queryKey: ['all-users'],
    queryFn: fetchAllUsers,
    enabled: isAdmin,
  });

  if (isLoading) {
    return (
      <div>
        <div className="mb-8">
          <div className="skeleton h-8 w-64 mb-2" />
          <div className="skeleton h-4 w-40" />
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  const { myTasks, overdueTasks, statusCounts, myTaskCount, recentActivity, projects, totalOverdue } = data;

  // Member dashboard — sirf apne tasks
  if (!isAdmin) {
    return (
      <div>
        <PageHeader
          title={`Welcome, ${user?.name?.split(' ')[0]} 👤`}
          subtitle="Your assigned tasks"
        />

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard label="My Tasks" value={myTaskCount} accent />
          <StatCard label="In Progress" value={statusCounts.IN_PROGRESS} />
          <StatCard label="Completed" value={statusCounts.DONE} />
          <StatCard label="Overdue" value={totalOverdue} sub={totalOverdue > 0 ? 'Needs attention' : 'All on track'} />
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* My Tasks */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
              <h2 className="font-semibold text-white">My Assigned Tasks</h2>
              <span className="text-xs text-gray-500">{myTasks.length} tasks</span>
            </div>
            {myTasks.length === 0 ? (
              <EmptyState icon="✓" title="No tasks assigned to you" description="Admin will assign tasks to you soon!" />
            ) : (
              <div className="divide-y divide-surface-border">
                {myTasks.map((task) => {
                  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'DONE';
                  return (
                    <Link
                      key={task.id}
                      to={`/projects/${task.projectId}/tasks/${task.id}`}
                      className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium truncate ${overdue ? 'text-red-400' : 'text-white'}`}>
                          {task.title} {overdue && '⚠'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{task.project.name}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <StatusBadge status={task.status} />
                        {task.dueDate && (
                          <span className={`text-xs ${overdue ? 'text-red-400 font-medium' : 'text-gray-500'}`}>
                            {format(new Date(task.dueDate), 'MMM d')}
                          </span>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Overdue */}
          <div className="card overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
              <h2 className="font-semibold text-white">Overdue Tasks</h2>
              {overdueTasks.length > 0 && (
                <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">{overdueTasks.length} overdue</span>
              )}
            </div>
            {overdueTasks.length === 0 ? (
              <EmptyState icon="✓" title="No overdue tasks" description="Everything is on schedule!" />
            ) : (
              <div className="divide-y divide-surface-border">
                {overdueTasks.map((task) => (
                  <Link
                    key={task.id}
                    to={`/projects/${task.projectId}/tasks/${task.id}`}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-red-400 truncate">{task.title}</p>
                      <p className="text-xs text-gray-500 truncate">{task.project.name}</p>
                    </div>
                    <span className="text-xs text-red-400 font-medium">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Admin dashboard — sab kuch dikhta hai
  return (
    <div>
      <PageHeader
        title={`Dashboard 👑`}
        subtitle="Admin overview — all projects and members"
        action={<Link to="/projects/new" className="btn-primary">+ New Project</Link>}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Tasks" value={(statusCounts.TODO + statusCounts.IN_PROGRESS + statusCounts.DONE)} accent />
        <StatCard label="In Progress" value={statusCounts.IN_PROGRESS} />
        <StatCard label="Completed" value={statusCounts.DONE} />
        <StatCard label="Overdue" value={totalOverdue} sub={totalOverdue > 0 ? 'Needs attention' : 'All on track'} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">

        {/* All Users — Admin only */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
            <h2 className="font-semibold text-white">All Team Members</h2>
            <span className="text-xs text-gray-500">{allUsers?.length || 0} users</span>
          </div>
          {!allUsers || allUsers.length === 0 ? (
            <EmptyState icon="👥" title="No users yet" />
          ) : (
            <div className="divide-y divide-surface-border">
              {allUsers.map((u) => (
                <div key={u.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={u.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{u.name}</p>
                    <p className="text-xs text-gray-500 truncate">{u.email}</p>
                  </div>
                  <span className={`badge text-xs ${u.role === 'ADMIN' ? 'bg-brand-600/20 text-brand-400' : 'bg-surface-3 text-gray-400'}`}>
                    {u.role}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue Tasks */}
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
            <h2 className="font-semibold text-white">Overdue Tasks</h2>
            {overdueTasks.length > 0 && (
              <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">{overdueTasks.length} overdue</span>
            )}
          </div>
          {overdueTasks.length === 0 ? (
            <EmptyState icon="✓" title="No overdue tasks" description="Everything is on schedule!" />
          ) : (
            <div className="divide-y divide-surface-border">
              {overdueTasks.map((task) => (
                <Link
                  key={task.id}
                  to={`/projects/${task.projectId}/tasks/${task.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-red-400 truncate">{task.title}</p>
                    <p className="text-xs text-gray-500 truncate">{task.project.name}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {task.assignee && <Avatar name={task.assignee.name} size="sm" />}
                    <span className="text-xs text-red-400 font-medium">
                      {format(new Date(task.dueDate), 'MMM d')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Projects Summary */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-border">
            <h2 className="font-semibold text-white">All Projects</h2>
            <Link to="/projects" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
          </div>
          {projects.length === 0 ? (
            <EmptyState
              icon="◈"
              title="No projects yet"
              action={<Link to="/projects/new" className="btn-primary">New Project</Link>}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
              {projects.map((project) => {
                const done = project.tasks.filter((t) => t.status === 'DONE').length;
                const total = project.tasks.length;
                return (
                  <Link
                    key={project.id}
                    to={`/projects/${project.id}`}
                    className="p-4 bg-surface-2 hover:bg-surface-3 border border-surface-border hover:border-brand-600/30 rounded-lg transition-all duration-200"
                  >
                    <p className="font-medium text-white text-sm mb-1 truncate">{project.name}</p>
                    <p className="text-xs text-gray-500 mb-3">{project._count.members} members</p>
                    <ProgressBar done={done} total={total} />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card overflow-hidden lg:col-span-2">
          <div className="px-5 py-4 border-b border-surface-border">
            <h2 className="font-semibold text-white">Recent Activity</h2>
          </div>
          {recentActivity.length === 0 ? (
            <EmptyState icon="◎" title="No activity yet" />
          ) : (
            <div className="divide-y divide-surface-border">
              {recentActivity.map((task) => (
                <Link
                  key={task.id}
                  to={`/projects/${task.projectId}/tasks/${task.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-surface-2 transition-colors"
                >
                  <Avatar name={task.createdBy.name} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate font-medium">{task.title}</p>
                    <p className="text-xs text-gray-500 truncate">
                      {task.project.name} · {format(new Date(task.updatedAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={task.status} />
                    <PriorityBadge priority={task.priority} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}