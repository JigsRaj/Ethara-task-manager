import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Spinner, FormField } from '../components/ui';

export default function SignupPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'MEMBER' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const res = await api.post('/auth/signup', form);
      const { user, accessToken, refreshToken } = res.data.data;
      login(user, accessToken, refreshToken);
      toast.success(`Welcome to Ethara, ${user.name}!`);
      navigate('/dashboard');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors) {
        const fieldErrors = {};
        apiErrors.forEach((e) => { fieldErrors[e.field] = e.message; });
        setErrors(fieldErrors);
      } else {
        toast.error(err.response?.data?.message || 'Signup failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-brand-600/20 border border-brand-600/40 rounded-xl mb-4">
            <span className="text-brand-400 font-bold text-xl">E</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Create your account</h1>
          <p className="text-gray-400 text-sm mt-1">Join Ethara and manage your team's work</p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField label="Full name" error={errors.name}>
              <input
                type="text"
                className="input"
                placeholder="Jane Smith"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Email" error={errors.email}>
              <input
                type="email"
                className="input"
                placeholder="you@ethara.ai"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Password" error={errors.password}>
              <input
                type="password"
                className="input"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </FormField>

            {/* Role Selection */}
            <FormField label="I am signing up as" error={errors.role}>
              <div className="grid grid-cols-2 gap-3 mt-1">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'ADMIN' })}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-center ${
                    form.role === 'ADMIN'
                      ? 'border-brand-500 bg-brand-600/20 text-brand-400'
                      : 'border-surface-border bg-surface-2 text-gray-400 hover:border-brand-600/40'
                  }`}
                >
                  <div className="text-lg mb-1">👑</div>
                  <div className="text-sm font-semibold">Admin</div>
                  <div className="text-xs opacity-70">Create & manage projects</div>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'MEMBER' })}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-center ${
                    form.role === 'MEMBER'
                      ? 'border-brand-500 bg-brand-600/20 text-brand-400'
                      : 'border-surface-border bg-surface-2 text-gray-400 hover:border-brand-600/40'
                  }`}
                >
                  <div className="text-lg mb-1">👤</div>
                  <div className="text-sm font-semibold">Member</div>
                  <div className="text-xs opacity-70">Work on assigned tasks</div>
                </button>
              </div>
            </FormField>

            <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
              {loading ? <Spinner size="sm" /> : null}
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <div className="mt-4 pt-4 border-t border-surface-border text-center">
            <p className="text-sm text-gray-400">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}