import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isPast } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import {
  PageHeader, StatusBadge, PriorityBadge, RoleBadge, Avatar, ProgressBar,
  EmptyState, LoadingPage, Modal, Spinner,
} from '../components/ui';
import MemberModal from '../components/modals/MemberModal';

const fetchProject = async (id) => {
  const res = await api.get(`/projects/${id}`);
  return res.data.data;
};

const fetchTasks = async (id, filters) => {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.priority) params.set('priority', filters.priority);
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId);
  const res = await api.get(`/projects/${id}/tasks?${params}`);
  return res.data.data;
};

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [filters, setFilters] = useState({ status: '', priority: '', assigneeId: '' });
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const { data: project, isLoading: projectLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchProject(id),
  });

  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['tasks', id, filters],
    queryFn: () => fetchTasks(id, filters),
    enabled: !!project,
  });

  const myMembership = project?.members?.find((m) => m.user.id === user?.id);
  const isAdmin = myMembership?.role === 'ADMIN';

  const deleteProject = useMutation({
    mutationFn: () => api.delete(`/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success('Project deleted');
      navigate('/projects');
    },
    onError: () => toast.error('Failed to delete project'),
  });

  const updateTaskStatus = useMutation({
    mutationFn: ({ taskId, status }) => api.put(`/projects/${id}/tasks/${taskId}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Status updated');
    },
    onError: () => toast.error('Failed to update status'),
  });

  if (projectLoading) return <LoadingPage />;
  if (!project) return <div className="text-red-400">Project not found.</div>;

  const done = tasks?.filter((t) => t.status === 'DONE').length || 0;
  const total = tasks?.length || 0;

  return (
    <div>
      <PageHeader
        title={project.name}
        subtitle={project.description || 'No description'}
        action={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMemberModalOpen(true)}
              className="btn-secondary"
            >
              ⬡ Members ({project.members?.length})
            </button>
            {isAdmin && (
              <Link to={`/projects/${id}/tasks/new`} className="btn-primary">
                + New Task
              </Link>
            )}
          </div>
        }
      />

      {/* Project meta */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {myMembership && <RoleBadge role={myMembership.role} />}
        <span className="text-xs text-gray-500">
          Created {format(new Date(project.createdAt), 'MMM d, yyyy')}
        </span>
        <div className="flex items-center gap-1">
          {project.members?.slice(0, 5).map((m) => (
            <Avatar key={m.id} name={m.user.name} size="sm" />
          ))}
        </div>
        {isAdmin && (
          <button
            onClick={() => setDeleteConfirm(true)}
            className="ml-auto text-xs text-red-400 hover:text-red-300 transition-colors"
          >
            Delete project
          </button>
        )}
      </div>

      {/* Progress */}
      <div className="card p-4 mb-6">
        <ProgressBar done={done} total={total} />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <select
          className="input w-auto text-sm"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          <option value="TODO">To Do</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
        <select
          className="input w-auto text-sm"
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
        >
          <option value="">All Priorities</option>
          <option value="HIGH">High</option>
          <option value="MEDIUM">Medium</option>
          <option value="LOW">Low</option>
        </select>
        <select
          className="input w-auto text-sm"
          value={filters.assigneeId}
          onChange={(e) => setFilters({ ...filters, assigneeId: e.target.value })}
        >
          <option value="">All Assignees</option>
          {project.members?.map((m) => (
            <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
          ))}
        </select>
        {(filters.status || filters.priority || filters.assigneeId) && (
          <button
            className="text-xs text-brand-400 hover:text-brand-300"
            onClick={() => setFilters({ status: '', priority: '', assigneeId: '' })}
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Tasks */}
      {tasksLoading ? (
        <div className="flex justify-center py-12"><Spinner /></div>
      ) : tasks?.length === 0 ? (
        <EmptyState
          icon="◇"
          title="No tasks found"
          description={isAdmin ? 'Create the first task for this project.' : 'No tasks match the current filters.'}
          action={isAdmin ? <Link to={`/projects/${id}/tasks/new`} className="btn-primary">Create Task</Link> : null}
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-border">
                  <th className="text-left px-5 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Task</th>
                  <th className="text-left px-3 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Status</th>
                  <th className="text-left px-3 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium">Priority</th>
                  <th className="text-left px-3 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium hidden md:table-cell">Assignee</th>
                  <th className="text-left px-3 py-3 text-xs text-gray-500 uppercase tracking-wide font-medium hidden lg:table-cell">Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {tasks.map((task) => {
                  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'DONE';
                  return (
                    <tr key={task.id} className={`hover:bg-surface-2 transition-colors ${overdue ? 'bg-red-900/5' : ''}`}>
                      <td className="px-5 py-3">
                        <Link
                          to={`/projects/${id}/tasks/${task.id}`}
                          className="font-medium text-white hover:text-brand-400 transition-colors text-sm"
                        >
                          {task.title}
                          {overdue && <span className="ml-2 text-red-400 text-xs">⚠ Overdue</span>}
                        </Link>
                        {task.description && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">{task.description}</p>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {(isAdmin || task.assigneeId === user?.id) ? (
                          <select
                            className="bg-transparent border-0 text-xs p-0 cursor-pointer focus:outline-none"
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus.mutate({ taskId: task.id, status: e.target.value })
                            }
                          >
                            <option value="TODO">To Do</option>
                            <option value="IN_PROGRESS">In Progress</option>
                            <option value="DONE">Done</option>
                          </select>
                        ) : (
                          <StatusBadge status={task.status} />
                        )}
                      </td>
                      <td className="px-3 py-3"><PriorityBadge priority={task.priority} /></td>
                      <td className="px-3 py-3 hidden md:table-cell">
                        {task.assignee ? (
                          <div className="flex items-center gap-2">
                            <Avatar name={task.assignee.name} size="sm" />
                            <span className="text-xs text-gray-400 hidden lg:block">{task.assignee.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-600">Unassigned</span>
                        )}
                      </td>
                      <td className="px-3 py-3 hidden lg:table-cell">
                        {task.dueDate ? (
                          <span className={`text-xs ${overdue ? 'text-red-400 font-medium' : 'text-gray-400'}`}>
                            {format(new Date(task.dueDate), 'MMM d, yyyy')}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Member Modal */}
      <MemberModal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        project={project}
        currentUserRole={myMembership?.role}
      />

      {/* Delete confirm */}
      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Project">
        <p className="text-gray-300 mb-5 text-sm">
          Are you sure you want to delete <strong className="text-white">{project.name}</strong>?
          This will permanently remove all tasks and data.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => deleteProject.mutate()}
            className="btn-danger"
            disabled={deleteProject.isPending}
          >
            {deleteProject.isPending ? <Spinner size="sm" /> : null}
            Delete Project
          </button>
          <button onClick={() => setDeleteConfirm(false)} className="btn-secondary">Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
