import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Modal, Avatar, RoleBadge, Spinner, FormField } from '../ui';

export default function MemberModal({ open, onClose, project, currentUserRole }) {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('MEMBER');
  const isAdmin = currentUserRole === 'ADMIN';

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['project', project.id] });
  };

  const addMutation = useMutation({
    mutationFn: (data) => api.post(`/projects/${project.id}/members`, data),
    onSuccess: () => {
      invalidate();
      toast.success('Member added!');
      setEmail('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to add member'),
  });

  const removeMutation = useMutation({
    mutationFn: (userId) => api.delete(`/projects/${project.id}/members/${userId}`),
    onSuccess: () => {
      invalidate();
      toast.success('Member removed');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to remove member'),
  });

  const handleAdd = (e) => {
    e.preventDefault();
    addMutation.mutate({ email, role });
  };

  return (
    <Modal open={open} onClose={onClose} title="Manage Members">
      <div className="space-y-5">
        {/* Add member form (admin only) */}
        {isAdmin && (
          <form onSubmit={handleAdd} className="space-y-3">
            <FormField label="Invite by email">
              <input
                type="email"
                className="input"
                placeholder="colleague@ethara.ai"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </FormField>
            <div className="flex gap-2">
              <select
                className="input flex-1"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="MEMBER">Member</option>
                <option value="ADMIN">Admin</option>
              </select>
              <button
                type="submit"
                className="btn-primary whitespace-nowrap"
                disabled={addMutation.isPending}
              >
                {addMutation.isPending ? <Spinner size="sm" /> : 'Add'}
              </button>
            </div>
          </form>
        )}

        {/* Member list */}
        <div>
          <p className="label mb-2">Current members ({project.members?.length})</p>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {project.members?.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 p-3 bg-surface-2 rounded-lg border border-surface-border"
              >
                <Avatar name={member.user.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{member.user.name}</p>
                  <p className="text-xs text-gray-500 truncate">{member.user.email}</p>
                </div>
                <RoleBadge role={member.role} />
                {isAdmin && member.user.id !== project.ownerId && (
                  <button
                    onClick={() => removeMutation.mutate(member.user.id)}
                    disabled={removeMutation.isPending}
                    className="text-red-400 hover:text-red-300 text-sm ml-1 transition-colors"
                    title="Remove member"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
