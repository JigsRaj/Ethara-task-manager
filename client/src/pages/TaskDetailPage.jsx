import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, isPast } from 'date-fns';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import {
  PageHeader, StatusBadge, PriorityBadge, Avatar, FormField, Spinner, LoadingPage, Modal,
} from '../components/ui';

const fetchTask = async (projectId, taskId) => {
  const res = await api.get(`/projects/${projectId}/tasks/${taskId}`);
  return res.data.data;
};

const fetchProject = async (id) => {
  const res = await api.get(`/projects/${id}`);
  return res.data.data;
};

export default function TaskDetailPage() {
  const { id: projectId, taskId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});

  const { data: task, isLoading: taskLoading } = useQuery({
    queryKey: ['task', projectId, taskId],
    queryFn: () => fetchTask(projectId, taskId),
  });

  const { data: project } = useQuery({
    queryKey: ['project', projectId],
    queryFn: () => fetchProject(projectId),
  });

  const myMembership = project?.members?.find((m) => m.user.id === user?.id);
  const isAdmin = myMembership?.role === 'ADMIN';
  const isAssignee = task?.assigneeId === user?.id;
  const canEdit = isAdmin || isAssignee;

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? format(new Date(task.dueDate), 'yyyy-MM-dd') : '',
        assigneeId: task.assigneeId || '',
      });
    }
  }, [task]);

  const updateMutation = useMutation({
    mutationFn: (data) => api.put(`/projects/${projectId}/tasks/${taskId}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', projectId, taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Task updated!');
      setEditing(false);
    },
    onError: (err) => {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const fieldErrors = {};
        apiErrors.forEach((e) => { fieldErrors[e.field] = e.message; });
        setErrors(fieldErrors);
      } else {
        toast.error(err.response?.data?.message || 'Failed to update task');
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/projects/${projectId}/tasks/${taskId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Task deleted');
      navigate(`/projects/${projectId}`);
    },
    onError: () => toast.error('Failed to delete task'),
  });

  const handleSave = (e) => {
    e.preventDefault();
    setErrors({});
    const payload = { ...form };
    if (!payload.assigneeId) payload.assigneeId = null;
    if (!payload.dueDate) payload.dueDate = null;
    else payload.dueDate = new Date(payload.dueDate).toISOString();
    updateMutation.mutate(payload);
  };

  if (taskLoading) return <LoadingPage />;
  if (!task) return <div className="text-red-400">Task not found.</div>;

  const overdue = task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'DONE';

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={editing ? 'Edit Task' : task.title}
        subtitle={
          <span className="flex items-center gap-2">
            <Link to={`/projects/${projectId}`} className="text-brand-400 hover:underline">
              {task.project?.name}
            </Link>
            {overdue && <span className="text-red-400 text-xs font-medium">⚠ Overdue</span>}
          </span>
        }
        action={
          <div className="flex gap-2">
            {canEdit && !editing && (
              <button onClick={() => setEditing(true)} className="btn-secondary">Edit</button>
            )}
            {isAdmin && !editing && (
              <button onClick={() => setDeleteConfirm(true)} className="btn-danger">Delete</button>
            )}
            {editing && (
              <button onClick={() => setEditing(false)} className="btn-secondary">Cancel</button>
            )}
            <Link to={`/projects/${projectId}`} className="btn-secondary">← Back</Link>
          </div>
        }
      />

      {editing ? (
        <div className="card p-6">
          <form onSubmit={handleSave} className="space-y-5">
            <FormField label="Task title" error={errors.title}>
              <input
                type="text"
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </FormField>

            <FormField label="Description" error={errors.description}>
              <textarea
                className="input resize-none"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </FormField>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Status">
                <select
                  className="input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </FormField>

              {isAdmin && (
                <FormField label="Priority">
                  <select
                    className="input"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </FormField>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Due date">
                <input
                  type="date"
                  className="input"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                />
              </FormField>

              {isAdmin && (
                <FormField label="Assignee">
                  <select
                    className="input"
                    value={form.assigneeId}
                    onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {project?.members?.map((m) => (
                      <option key={m.user.id} value={m.user.id}>{m.user.name}</option>
                    ))}
                  </select>
                </FormField>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="btn-primary" disabled={updateMutation.isPending}>
                {updateMutation.isPending ? <Spinner size="sm" /> : null}
                Save Changes
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Status & priority row */}
          <div className="card p-5">
            <div className="flex flex-wrap gap-4 items-center">
              <div>
                <p className="text-xs text-gray-500 mb-1">Status</p>
                <StatusBadge status={task.status} />
              </div>
              <div>
                <p className="text-xs text-gray-500 mb-1">Priority</p>
                <PriorityBadge priority={task.priority} />
              </div>
              {task.dueDate && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Due Date</p>
                  <p className={`text-sm font-medium ${overdue ? 'text-red-400' : 'text-white'}`}>
                    {format(new Date(task.dueDate), 'MMM d, yyyy')}
                    {overdue && ' (Overdue)'}
                  </p>
                </div>
              )}
              {task.assignee && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">Assignee</p>
                  <div className="flex items-center gap-2">
                    <Avatar name={task.assignee.name} size="sm" />
                    <span className="text-sm text-white">{task.assignee.name}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {task.description && (
            <div className="card p-5">
              <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Description</p>
              <p className="text-sm text-gray-200 whitespace-pre-wrap">{task.description}</p>
            </div>
          )}

          {/* Meta */}
          <div className="card p-5">
            <p className="text-xs text-gray-500 mb-3 uppercase tracking-wide">Details</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-500 w-28">Created by</span>
                <div className="flex items-center gap-2">
                  <Avatar name={task.createdBy?.name} size="sm" />
                  <span className="text-white">{task.createdBy?.name}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 w-28">Created</span>
                <span className="text-white">{format(new Date(task.createdAt), 'MMM d, yyyy h:mm a')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 w-28">Last updated</span>
                <span className="text-white">{format(new Date(task.updatedAt), 'MMM d, yyyy h:mm a')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Task">
        <p className="text-gray-300 mb-5 text-sm">
          Are you sure you want to delete <strong className="text-white">{task.title}</strong>? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => deleteMutation.mutate()}
            className="btn-danger"
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? <Spinner size="sm" /> : null}
            Delete Task
          </button>
          <button onClick={() => setDeleteConfirm(false)} className="btn-secondary">Cancel</button>
        </div>
      </Modal>
    </div>
  );
}
