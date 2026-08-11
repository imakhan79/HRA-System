import React from 'react';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';
import { Cpu, User, Shield, Briefcase, ChevronDown, Sparkles } from 'lucide-react';

export default function Header() {
  const { user, allUsers, switchRole, setUserById } = useAuth();
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'recruiter': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'candidate': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800/80 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-blue-500/25 ring-1 ring-white/20">
            IQ
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-display">IQ200</span>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 border border-blue-500/30">
                Enterprise HR
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block font-medium">IT Assessment & Candidate Ranking Platform</p>
          </div>
        </div>

        {/* Persona Switcher & Current User */}
        <div className="flex items-center gap-4">
          
          {/* Quick Persona Pill Buttons */}
          <div className="hidden md:flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700/60">
            <span className="text-xs text-slate-400 px-2 flex items-center gap-1 font-medium">
              <Sparkles size={12} className="text-amber-400" /> Switch Role:
            </span>
            <button
              onClick={() => switchRole('candidate')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                user?.role === 'candidate'
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <User size={12} /> Candidate
            </button>
            <button
              onClick={() => switchRole('recruiter')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                user?.role === 'recruiter'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <Briefcase size={12} /> Recruiter
            </button>
            <button
              onClick={() => switchRole('admin')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                user?.role === 'admin'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              <Shield size={12} /> Admin
            </button>
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-700"
            >
              <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 overflow-hidden flex items-center justify-center font-bold text-white text-sm">
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt={user.full_name} className="w-full h-full object-cover" />
                ) : (
                  user?.full_name?.charAt(0) || 'U'
                )}
              </div>
              <div className="text-left hidden sm:block">
                <div className="text-xs font-semibold text-white leading-none mb-1 flex items-center gap-1.5">
                  {user?.full_name}
                  <span className={`text-[10px] px-1.5 py-0.2 rounded border font-medium uppercase ${getRoleBadgeColor(user?.role || 'candidate')}`}>
                    {user?.role}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 leading-none">{user?.email}</div>
              </div>
              <ChevronDown size={14} className="text-slate-400" />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-50 text-slate-200">
                <div className="px-4 py-2 border-b border-slate-700 mb-1">
                  <p className="text-xs font-semibold text-white">{user?.full_name}</p>
                  <p className="text-[11px] text-slate-400">{user?.email}</p>
                  <p className="text-[11px] text-blue-400 font-medium mt-0.5">{user?.headline || 'IT Professional'}</p>
                </div>

                <div className="px-2 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Switch Active Account
                </div>

                {allUsers.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => {
                      setUserById(u.id);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between hover:bg-slate-700/60 transition-colors ${
                      u.id === user?.id ? 'bg-blue-600/20 text-blue-300 font-medium' : 'text-slate-300'
                    }`}
                  >
                    <div className="truncate">
                      <div className="font-medium text-white">{u.full_name}</div>
                      <div className="text-[10px] text-slate-400">{u.email}</div>
                    </div>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase ${getRoleBadgeColor(u.role)}`}>
                      {u.role}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
}
