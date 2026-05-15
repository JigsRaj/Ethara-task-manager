import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import {
  PageHeader, EmptyState, SkeletonCard, ProgressBar, RoleBadge, Avatar,
} from '../components/ui';

const fetchProjects = async () => {
  const res = await api.get('/projects');
  return res.data.data;
};

export default function ProjectsPage() {
  const { user } = useAuth();
  const { data: projects, isLoading } = useQuery({ queryKey: ['projects'], queryFn: fetchProjects });

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="All projects you're a part of"
        action={
          <Link to="/projects/new" className="btn-primary">
            + New Project
          </Link>
        }
      />

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : projects?.length === 0 ? (
        <EmptyState
          icon="◈"
          title="No projects yet"
          description="Create your first project and start collaborating with your team."
          action={<Link to="/projects/new" className="btn-primary">Create Project</Link>}
        />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects?.map((project) => {
            const myMembership = project.members.find((m) => m.user.id === user?.id);
            const done = project.tasks.filter((t) => t.status === 'DONE').length;
            const total = project.tasks.length;
            const inProgress = project.tasks.filter((t) => t.status === 'IN_PROGRESS').length;

            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="card p-5 hover:border-brand-600/40 hover:bg-surface-2 transition-all duration-200 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-8 h-8 bg-brand-600/20 border border-brand-600/30 rounded-lg flex items-center justify-center text-brand-400 font-bold text-sm group-hover:bg-brand-600/30 transition-colors">
                    {project.name[0].toUpperCase()}
                  </div>
                  {myMembership && <RoleBadge role={myMembership.role} />}
                </div>

                <h3 className="font-semibold text-white mb-1 group-hover:text-brand-400 transition-colors">
                  {project.name}
                </h3>
                {project.description && (
                  <p className="text-xs text-gray-400 mb-4 line-clamp-2">{project.description}</p>
                )}

                <div className="mb-4">
                  <ProgressBar done={done} total={total} />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {project.members.slice(0, 4).map((m) => (
                      <Avatar key={m.id} name={m.user.name} size="sm" />
                    ))}
                    {project.members.length > 4 && (
                      <span className="text-xs text-gray-500 ml-1">+{project.members.length - 4}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {inProgress > 0 && (
                      <span className="text-blue-400">{inProgress} active</span>
                    )}
                    <span>{total} tasks</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
