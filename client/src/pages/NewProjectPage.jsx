import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import toast from 'react-hot-toast';
import { PageHeader, FormField, Spinner } from '../components/ui';

export default function NewProjectPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  const mutation = useMutation({
    mutationFn: (data) => api.post('/projects', data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Project created!');
      navigate(`/projects/${res.data.data.id}`);
    },
    onError: (err) => {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const fieldErrors = {};
        apiErrors.forEach((e) => { fieldErrors[e.field] = e.message; });
        setErrors(fieldErrors);
      } else {
        toast.error(err.response?.data?.message || 'Failed to create project');
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrors({});
    mutation.mutate(form);
  };

  return (
    <div className="max-w-lg">
      <PageHeader
        title="New Project"
        subtitle="Create a project and invite your team"
        action={
          <Link to="/projects" className="btn-secondary">
            ← Back
          </Link>
        }
      />

      <div className="card p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormField label="Project name" error={errors.name}>
            <input
              type="text"
              className="input"
              placeholder="e.g. Ethara Platform v2"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </FormField>

          <FormField label="Description (optional)" error={errors.description}>
            <textarea
              className="input resize-none"
              rows={4}
              placeholder="What is this project about?"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="btn-primary"
              disabled={mutation.isPending}
            >
              {mutation.isPending ? <Spinner size="sm" /> : null}
              {mutation.isPending ? 'Creating...' : 'Create Project'}
            </button>
            <Link to="/projects" className="btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
