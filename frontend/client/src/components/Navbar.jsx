import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Navbar = () => {
  const { displayName, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const logoutUser = () => {
    logout();
    toast('Signed out successfully', 'info');
    navigate('/');
  };

  return (
    <div className="shadow-sm bg-white border-b border-slate-100 sticky top-0 z-40">
      <nav className="flex items-center justify-between max-w-7xl mx-auto px-4 py-3 text-slate-800">
        <Link to="/app" className="flex items-center gap-2">
          <img src="/logo.svg" alt="logo" className="h-10 w-auto" />
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="max-sm:hidden text-slate-600">
            Hi, <span className="font-medium text-slate-900">{displayName}</span>
          </span>
          <button
            type="button"
            onClick={logoutUser}
            className="bg-white hover:bg-slate-50 border border-gray-200 px-5 py-1.5 rounded-full text-slate-700 font-medium active:scale-95 transition-all"
          >
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
