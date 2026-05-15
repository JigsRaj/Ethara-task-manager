import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';
import { PageHeader, FormField, Spinner, LoadingPage } from '../components/ui';

const fetchProject = async (id) => {
  const res = await api.get(`/projects/${id}`);
  return res.data.data;
};

const fetchAllUsers = async () => {
  const res = await api.get('/users');
  return res.data.data;
};

export default function NewTaskPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: project, isLoading } = useQuery({
    queryKey: ['project', id],
    queryFn: () => fetchProject(id),
  });

  const { data: allUsers } = useQuery({
    queryKey: ['all-users'],
    queryFn: fetchAllUsers,
  });

  const [form, setForm] = useState({
    title: '',
    description: '',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: '',
    assigneeId: '',
  });
  const [errors, setErrors] = useState({});

  const mutation = useMutation({
    mutationFn: (data) => api.post(`/projects/${id}/tasks`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', id] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Task created!');
      navigate(`/projects/${id}`);
    },
    onError: (err) => {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const fieldErrors = {};
        apiErrors.forEach((e) => { fieldErrors[e.field] = e.message; });
        setErrors(fieldErrors);
      } else {
        toast.error(err.response?.data?.message || 'Failed to create task');
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    const payload = { ...form };
    if (!payload.assigneeId) delete payload.assigneeId;
    if (!payload.dueDate) delete payload.dueDate;
    else payload.dueDate = new Date(payload.dueDate).toISOString();
    mutation.mutate(payload);
  };

  if (isLoading) return <LoadingPage />;

  return (
    <div className="max-w-lg">
      <PageHeader
        title="New Task"
        subtitle={`Creating in "${project?.name}"`}
        action={
          <Link to={`/projects/${id}`} className="btn-secondary">← Back</Link>
        }
      />

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormField label="Task title" error={errors.title}>
            <input
              type="text"
              className="input"
              placeholder="e.g. Implement user authentication"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Description (optional)" error={errors.description}>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="Task details, acceptance criteria..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Status" error={errors.status}>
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

            <FormField label="Priority" error={errors.priority}>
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Due date (optional)" error={errors.dueDate}>
              <input
                type="date"
                className="input"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </FormField>

            <FormField label="Assignee (optional)" error={errors.assigneeId}>
              <select
                className="input"
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {allUsers?.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </FormField>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={mutation.isPending}>
              {mutation.isPending ? <Spinner size="sm" /> : null}
              {mutation.isPending ? 'Creating...' : 'Create Task'}
            </button>
            <Link to={`/projects/${id}`} className="btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}