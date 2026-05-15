import React from 'react';

export const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' };
  return (
    <div
      className={`${sizes[size]} border-2 border-brand-500 border-t-transparent rounded-full animate-spin`}
    />
  );
};

export const LoadingPage = () => (
  <div className="flex items-center justify-center py-20">
    <Spinner size="lg" />
  </div>
);

export const EmptyState = ({ icon = '◇', title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="text-5xl mb-4 text-gray-600">{icon}</div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    {description && <p className="text-gray-400 text-sm mb-6 max-w-sm">{description}</p>}
    {action}
  </div>
);

export const StatusBadge = ({ status }) => {
  const config = {
    TODO: { label: 'To Do', className: 'bg-gray-600/20 text-gray-400 border border-gray-600/30' },
    IN_PROGRESS: { label: 'In Progress', className: 'bg-blue-500/20 text-blue-400 border border-blue-500/30' },
    DONE: { label: 'Done', className: 'bg-green-500/20 text-green-400 border border-green-500/30' },
  };
  const c = config[status] || config.TODO;
  return <span className={`badge ${c.className}`}>{c.label}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const config = {
    LOW: { label: 'Low', className: 'bg-gray-600/20 text-gray-400' },
    MEDIUM: { label: 'Medium', className: 'bg-yellow-500/20 text-yellow-400' },
    HIGH: { label: 'High', className: 'bg-red-500/20 text-red-400' },
  };
  const c = config[priority] || config.MEDIUM;
  return <span className={`badge ${c.className}`}>{c.label}</span>;
};

export const RoleBadge = ({ role }) => (
  <span
    className={`badge ${
      role === 'ADMIN'
        ? 'bg-brand-600/20 text-brand-400 border border-brand-600/30'
        : 'bg-surface-3 text-gray-400 border border-surface-border'
    }`}
  >
    {role}
  </span>
);

export const Avatar = ({ name, size = 'sm' }) => {
  const initials = name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || '?';
  const sizes = { sm: 'w-6 h-6 text-xs', md: 'w-8 h-8 text-sm', lg: 'w-10 h-10 text-sm' };
  return (
    <div
      className={`${sizes[size]} bg-brand-600/30 border border-brand-600/50 rounded-md flex items-center justify-center font-bold text-brand-400 shrink-0`}
      title={name}
    >
      {initials}
    </div>
  );
};

export const StatCard = ({ label, value, sub, accent = false }) => (
  <div className={`card p-5 ${accent ? 'border-brand-600/40 bg-brand-600/5' : ''}`}>
    <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-3xl font-bold ${accent ? 'text-brand-400' : 'text-white'}`}>{value}</p>
    {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
  </div>
);

export const SkeletonCard = () => (
  <div className="card p-5 space-y-3">
    <div className="skeleton h-4 w-2/3" />
    <div className="skeleton h-3 w-full" />
    <div className="skeleton h-3 w-1/2" />
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="flex items-start justify-between mb-8">
    <div>
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      {subtitle && <p className="text-gray-400 text-sm mt-1">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const FormField = ({ label, error, children }) => (
  <div>
    {label && <label className="label">{label}</label>}
    {children}
    {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
  </div>
);

export const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-surface-1 border border-surface-border rounded-xl w-full max-w-md shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between p-5 border-b border-surface-border">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

export const ProgressBar = ({ done, total }) => {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-gray-500 mb-1">
        <span>{done}/{total} done</span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 bg-surface-3 rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-500 rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
