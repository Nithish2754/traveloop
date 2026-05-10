import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Compass, Map, PlusCircle, User, LogOut, LayoutDashboard, Shield
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/trips', icon: Map, label: 'My Trips' },
  { to: '/trips/new', icon: PlusCircle, label: 'New Trip' },
  { to: '/profile', icon: User, label: 'Profile' },
];

export default function Sidebar() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logoutUser(); navigate('/login'); };

  return (
    <aside className="hidden md:flex flex-col w-64 min-h-screen bg-white border-r border-sand-100 shadow-sm fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-sand-100">
        <div className="w-9 h-9 rounded-xl bg-terracotta-500 flex items-center justify-center shadow-glow">
          <Compass className="text-white" size={20} />
        </div>
        <span className="font-display font-bold text-xl text-charcoal">Traveloop</span>
      </div>

      {/* User info */}
      <div className="px-4 py-4 border-b border-sand-100">
        <div className="flex items-center gap-3 p-3 bg-parchment rounded-xl">
          {user?.profile_photo ? (
            <img src={user.profile_photo} alt={user.name} className="w-9 h-9 rounded-full object-cover" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-terracotta-100 flex items-center justify-center">
              <span className="font-display font-bold text-terracotta-600 text-sm">
                {user?.name?.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="min-w-0">
            <p className="font-semibold text-sm text-charcoal truncate">{user?.name}</p>
            <p className="text-xs text-sand-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
        <NavLink to="/admin" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
          <Shield size={18} />
          <span>Admin</span>
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-sand-100">
        <button onClick={handleLogout} className="sidebar-link w-full text-red-400 hover:text-red-500 hover:bg-red-50">
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </div>
    </aside>
  );
}
