import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  Briefcase, 
  FileCheck, 
  UserCheck, 
  BarChart2, 
  PlusCircle, 
  Users, 
  Settings, 
  BookOpen, 
  ShieldCheck, 
  Clock, 
  Layers
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { user } = useAuth();
  const role = user?.role || 'candidate';

  const getNavItems = () => {
    switch (role) {
      case 'candidate':
        return [
          { id: 'job-board', label: 'Explore IT Jobs', icon: Briefcase },
          { id: 'my-assessments', label: 'Test History & Scores', icon: FileCheck },
          { id: 'candidate-profile', label: 'My Resume & Profile', icon: UserCheck },
        ];
      case 'recruiter':
        return [
          { id: 'recruiter-dashboard', label: 'Hiring Analytics', icon: BarChart2 },
          { id: 'candidate-rankings', label: 'Candidate Rankings', icon: Users },
          { id: 'manage-jobs', label: 'Manage Job Listings', icon: Layers },
          { id: 'create-assessment', label: 'Create MCQ Assessment', icon: PlusCircle },
        ];
      case 'admin':
        return [
          { id: 'admin-dashboard', label: 'System Overview', icon: ShieldCheck },
          { id: 'manage-users', label: 'User & Role Directory', icon: Users },
          { id: 'manage-skills', label: 'Skill Taxonomy & Questions', icon: BookOpen },
          { id: 'audit-logs', label: 'Audit Logs & Settings', icon: Settings },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 border-r border-slate-800/80 flex flex-col justify-between shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 space-y-6">
        
        {/* Role Banner */}
        <div className="px-3.5 py-2.5 bg-slate-800/90 rounded-xl border border-slate-700/70 shadow-sm">
          <div className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider">Active Workspace</div>
          <div className="text-sm font-bold text-white capitalize flex items-center justify-between mt-0.5">
            <span className="tracking-tight">{role} Portal</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          <div className="px-3 text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2">
            Main Navigation
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 ring-1 ring-blue-500/50'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/80'
                }`}
              >
                <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 text-xs text-slate-500">
        <div className="flex items-center gap-2 mb-1 text-slate-400 font-medium">
          <Clock size={12} strokeWidth={2.5} /> Live Assessment Engine
        </div>
        <p className="text-[11px] text-slate-500">IQ200 Enterprise v2.4 • Powered by AI MCQ Gen & Real-time Scoring</p>
      </div>
    </aside>
  );
}
