import React, { useState, useEffect } from 'react';
import { Job, Submission, Assessment } from '../../types';
import { 
  BarChart2, 
  Users, 
  Award, 
  PlusCircle, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sparkles,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';

interface RecruiterDashboardProps {
  onNavigate: (tab: string) => void;
}

export default function RecruiterDashboard({ onNavigate }: RecruiterDashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecruiterData();
  }, []);

  async function fetchRecruiterData() {
    try {
      setLoading(true);
      const [jobsRes, assRes, subsRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/assessments'),
        fetch('/api/submissions')
      ]);

      const jobsData = await jobsRes.json();
      const assData = await assRes.json();
      const subsData = await subsRes.json();

      setJobs(jobsData || []);
      setAssessments(assData || []);
      setSubmissions(subsData || []);
    } catch (err) {
      console.error("Error loading recruiter analytics:", err);
    } finally {
      setLoading(false);
    }
  }

  const updateStage = async (submissionId: string, stage: string) => {
    try {
      const res = await fetch(`/api/submissions/${submissionId}/pipeline`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pipeline_stage: stage })
      });
      if (res.ok) {
        setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, pipeline_stage: stage as any } : s));
      }
    } catch (err) {
      console.error("Error updating pipeline stage:", err);
    }
  };

  // Metric Computations
  const totalApplicants = submissions.length;
  const passedCount = submissions.filter(s => s.passed).length;
  const passRate = totalApplicants > 0 ? Math.round((passedCount / totalApplicants) * 100) : 0;
  const shortlistedCount = submissions.filter(s => s.pipeline_stage === 'shortlisted' || s.pipeline_stage === 'interview_scheduled').length;
  
  const avgTimeMinutes = totalApplicants > 0
    ? Math.round(submissions.reduce((acc, s) => acc + (s.time_spent_seconds || 0), 0) / totalApplicants / 60)
    : 0;

  // Chart data: Score brackets distribution
  const scoreDistributionData = [
    { bracket: '0-49%', count: submissions.filter(s => s.score_percentage < 50).length, color: '#f87171' },
    { bracket: '50-69%', count: submissions.filter(s => s.score_percentage >= 50 && s.score_percentage < 70).length, color: '#fbbf24' },
    { bracket: '70-89%', count: submissions.filter(s => s.score_percentage >= 70 && s.score_percentage < 90).length, color: '#60a5fa' },
    { bracket: '90-100%', count: submissions.filter(s => s.score_percentage >= 90).length, color: '#34d399' }
  ];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Title & Actions */}
      <div className="bg-slate-900 text-white p-6 md:p-8 rounded-2xl border border-slate-800 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 mb-3">
            <BarChart2 size={14} className="text-blue-400" /> Recruiter Executive Dashboard
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Hiring Analytics & Candidate Pipeline</h1>
          <p className="text-slate-300 text-xs md:text-sm mt-1 max-w-xl">
            Real-time evaluation metrics, automated MCQ scoring distribution, and candidate ranking pipelines.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            onClick={() => onNavigate('create-assessment')}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
          >
            <Sparkles size={16} className="text-amber-300" /> AI MCQ Assessment Builder
          </button>
          <button
            onClick={() => onNavigate('manage-jobs')}
            className="px-4 py-2.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold transition-all flex items-center gap-2"
          >
            <PlusCircle size={16} /> Post Job Listing
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Candidates</span>
            <Users className="text-blue-600" size={18} />
          </div>
          <div className="text-3xl font-black text-slate-900">{totalApplicants}</div>
          <p className="text-[11px] text-slate-400 font-medium">Evaluated across all tests</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Assessment Pass Rate</span>
            <Award className="text-emerald-600" size={18} />
          </div>
          <div className="text-3xl font-black text-emerald-600">{passRate}%</div>
          <p className="text-[11px] text-slate-400 font-medium">{passedCount} passed threshold</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Shortlisted</span>
            <UserCheck className="text-indigo-600" size={18} />
          </div>
          <div className="text-3xl font-black text-indigo-600">{shortlistedCount}</div>
          <p className="text-[11px] text-slate-400 font-medium">Moved to interview pipeline</p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Avg Test Time</span>
            <Clock className="text-amber-600" size={18} />
          </div>
          <div className="text-3xl font-black text-slate-900">{avgTimeMinutes}m</div>
          <p className="text-[11px] text-slate-400 font-medium">Average test duration</p>
        </div>

      </div>

      {/* Analytics Chart & Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recharts Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Candidate Score Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown of candidate test results by percentage ranges</p>
            </div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              Automated Scoring
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreDistributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="bracket" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                  cursor={{ fill: 'rgba(241, 245, 249, 0.6)' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                  {scoreDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Job & Test Status Panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Active Job Assessments
          </h3>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {jobs.map(job => {
              const ass = assessments.find(a => a.id === job.assessment_id || a.job_id === job.id);
              const jobSubs = submissions.filter(s => s.job_id === job.id);
              return (
                <div key={job.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-slate-900">{job.title}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded">
                      {jobSubs.length} Tests
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Linked: {ass ? ass.title : 'No Assessment Linked'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Recent Submissions Quick Action Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Candidate Submissions</h3>
            <p className="text-xs text-slate-500">Instant candidate evaluation & stage management</p>
          </div>
          <button
            onClick={() => onNavigate('candidate-rankings')}
            className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            View Full Ranking Table <ChevronRight size={14} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Candidate</th>
                <th className="p-3">Score</th>
                <th className="p-3">Status</th>
                <th className="p-3">Pipeline Stage</th>
                <th className="p-3">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {submissions.slice(0, 5).map(sub => (
                <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{sub.candidate_name}</div>
                    <div className="text-[11px] text-slate-400">{sub.candidate_email}</div>
                  </td>
                  <td className="p-3">
                    <span className={`font-black text-sm ${sub.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                      {sub.score_percentage}%
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${
                      sub.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {sub.passed ? 'Passed' : 'Failed'}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-semibold rounded-lg uppercase text-[10px]">
                      {sub.pipeline_stage.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStage(sub.id, 'shortlisted')}
                        className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 font-bold rounded-lg text-[11px]"
                      >
                        Shortlist
                      </button>
                      <button
                        onClick={() => updateStage(sub.id, 'interview_scheduled')}
                        className="px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold rounded-lg text-[11px]"
                      >
                        Interview
                      </button>
                      <button
                        onClick={() => updateStage(sub.id, 'rejected')}
                        className="px-2.5 py-1 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 font-bold rounded-lg text-[11px]"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
