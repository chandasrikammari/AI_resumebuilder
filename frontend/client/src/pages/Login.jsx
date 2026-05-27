import React, { useState } from 'react';
import { Lock, Mail, User2Icon, Loader2 } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Login = () => {
  const query = new URLSearchParams(window.location.search);
  const urlState = query.get('state');
  const [state, setState] = useState(
    urlState === 'register' ? 'register' : 'login'
  );
  const [loading, setLoading] = useState(false);
  const { login, register, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/app';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  React.useEffect(() => {
    if (isAuthenticated) navigate(from, { replace: true });
  }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (state === 'login') {
        await login({ email: formData.email, password: formData.password });
        toast('Welcome back!', 'success');
      } else {
        await register({
          email: formData.email,
          password: formData.password,
          name: formData.name,
        });
        toast('Account created successfully', 'success');
      }
      navigate(from, { replace: true });
    } catch (err) {
      toast(err.message || 'Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50">
      <form
        onSubmit={handleSubmit}
        className="sm:w-[400px] w-full mx-4 text-center border border-gray-200/80 rounded-2xl px-8 py-2 bg-white shadow-xl shadow-slate-200/50"
      >
        <Link to="/" className="inline-block mt-8 mb-2">
          <img src="/logo.svg" alt="Resume Builder" className="h-10 mx-auto" />
        </Link>
        <h1 className="text-gray-900 text-2xl mt-4 font-semibold">
          {state === 'login' ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="text-gray-500 text-sm mt-2 mb-6">
          {state === 'login'
            ? 'Sign in to build and manage your resumes'
            : 'Start building AI-powered resumes in minutes'}
        </p>

        {state !== 'login' && (
          <div className="flex items-center mb-4 w-full bg-gray-50 border border-gray-200 h-12 rounded-xl overflow-hidden pl-4 gap-2 focus-within:ring-2 focus-within:ring-green-500/30 focus-within:border-green-500">
            <User2Icon size={16} className="text-gray-400 shrink-0" />
            <input
              type="text"
              name="name"
              placeholder="Full name"
              className="border-none outline-none ring-0 bg-transparent flex-1 text-sm"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
        )}

        <div className="flex items-center mb-4 w-full bg-gray-50 border border-gray-200 h-12 rounded-xl overflow-hidden pl-4 gap-2 focus-within:ring-2 focus-within:ring-green-500/30 focus-within:border-green-500">
          <Mail size={16} className="text-gray-400 shrink-0" />
          <input
            type="email"
            name="email"
            placeholder="Email address"
            className="border-none outline-none ring-0 bg-transparent flex-1 text-sm"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div className="flex items-center mb-6 w-full bg-gray-50 border border-gray-200 h-12 rounded-xl overflow-hidden pl-4 gap-2 focus-within:ring-2 focus-within:ring-green-500/30 focus-within:border-green-500">
          <Lock size={16} className="text-gray-400 shrink-0" />
          <input
            type="password"
            name="password"
            placeholder="Password (min. 8 characters)"
            minLength={8}
            className="border-none outline-none ring-0 bg-transparent flex-1 text-sm"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 rounded-xl text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 transition-all font-medium shadow-md shadow-green-500/25 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading && <Loader2 className="size-4 animate-spin" />}
          {state === 'login' ? 'Sign in' : 'Create account'}
        </button>

        <p className="text-gray-500 text-sm mt-5 mb-8">
          {state === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            type="button"
            onClick={() => setState((prev) => (prev === 'login' ? 'register' : 'login'))}
            className="text-green-600 font-medium hover:underline"
          >
            {state === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
