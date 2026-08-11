import React, { useState, useEffect } from 'react';
import { UserProfile, Job, Assessment, Submission } from '../../types';
import { Shield, Users, Briefcase, Award, Settings, Search, CheckCircle2, Trash2, Key } from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'users' | 'jobs' | 'assessments'>('users');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  async function fetchAdminData() {
    try {
      setLoading(true);
      const [uRes, jRes, aRes, sRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/jobs'),
        fetch('/api/assessments'),
        fetch('/api/submissions')
      ]);

      const uData = await uRes.json();
      const jData = await jRes.json();
      const aData = await aRes.json();
      const sData = await sRes.json();

      setUsers(uData || []);
      setJobs(jData || []);
      setAssessments(aData || []);
      setSubmissions(sData || []);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateRole = async (userId: string, newRole: 'candidate' | 'recruiter' | 'admin') => {
    try {
      const res = await fetch(`/api/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      }
    } catch (err) {
      console.error("Failed role update:", err);
    }
  };

  const filteredUsers = users.filter(u =>
    u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold border border-red-500/30 mb-3">
            <Shield size={14} className="text-red-400" /> Platform Admin Master Console
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">System Overseer & Security Control</h1>
          <p className="text-slate-300 text-xs md:text-sm mt-1 max-w-xl">
            Manage user accounts, RBAC permissions, skill standards, and global platform health logs.
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 p-4 rounded-xl text-center shrink-0 w-full md:w-auto">
          <div className="text-2xl font-black text-blue-400">{users.length}</div>
          <div className="text-xs text-slate-400 font-medium">Registered Platform Users</div>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Candidates</span>
          <div className="text-2xl font-black text-slate-900">{users.filter(u => u.role === 'candidate').length}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Recruiters</span>
          <div className="text-2xl font-black text-blue-600">{users.filter(u => u.role === 'recruiter').length}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">Active Jobs</span>
          <div className="text-2xl font-black text-emerald-600">{jobs.length}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">MCQ Assessments</span>
          <div className="text-2xl font-black text-amber-600">{assessments.length}</div>
        </div>

      </div>

      {/* Main Admin Section Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'users' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              User RBAC Management
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'jobs' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Global Job Registry ({jobs.length})
            </button>
            <button
              onClick={() => setActiveTab('assessments')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'assessments' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Assessments Standard ({assessments.length})
            </button>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={14} />
            <input
              type="text"
              placeholder="Search user or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Tab 1: RBAC Users Table */}
        {activeTab === 'users' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">User Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Current Role</th>
                  <th className="p-3">Skills Registered</th>
                  <th className="p-3">Role Modifier (RBAC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-bold text-slate-900">{u.full_name}</td>
                    <td className="p-3 text-slate-500">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        u.role === 'admin' ? 'bg-red-100 text-red-800' :
                        u.role === 'recruiter' ? 'bg-blue-100 text-blue-800' :
                        'bg-emerald-100 text-emerald-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {u.skills?.map(s => (
                          <span key={s} className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <select
                        value={u.role}
                        onChange={(e: any) => handleUpdateRole(u.id, e.target.value)}
                        className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-800"
                      >
                        <option value="candidate">Candidate</option>
                        <option value="recruiter">Recruiter</option>
                        <option value="admin">Platform Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Global Job Registry */}
        {activeTab === 'jobs' && (
          <div className="space-y-3">
            {jobs.map(j => (
              <div key={j.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{j.title}</span>
                  <p className="text-slate-500">{j.company_name} • {j.location} • {j.salary_range}</p>
                </div>
                <span className="font-bold uppercase px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                  Status: {j.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Tab 3: Assessments Standard */}
        {activeTab === 'assessments' && (
          <div className="space-y-3">
            {assessments.map(a => (
              <div key={a.id} className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{a.title}</span>
                  <p className="text-slate-500">{a.duration_minutes}m Duration • Pass Threshold: {a.passing_score}%</p>
                </div>
                <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  {a.questions?.length || 5} Questions Banked
                </span>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
