import React, { useState, useEffect } from 'react';
import { Submission, UserProfile, Job } from '../../types';
import { Award, Users, Filter, Search, ChevronDown, CheckCircle2, XCircle, FileText, ExternalLink, ShieldAlert, Sparkles } from 'lucide-react';

export default function CandidateRankings() {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedJobId, setSelectedJobId] = useState<string>('All');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'score' | 'time' | 'date'>('score');

  const [activeSubmissionModal, setActiveSubmissionModal] = useState<Submission | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      setLoading(true);
      const [subsRes, jobsRes, usersRes] = await Promise.all([
        fetch('/api/submissions'),
        fetch('/api/jobs'),
        fetch('/api/users')
      ]);

      const subsData = await subsRes.json();
      const jobsData = await jobsRes.json();
      const usersData = await usersRes.json();

      setSubmissions(subsData || []);
      setJobs(jobsData || []);
      setCandidates((usersData || []).filter((u: UserProfile) => u.role === 'candidate'));
    } catch (err) {
      console.error("Error fetching candidate rankings:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStage = async (submissionId: string, newStage: string) => {
    try {
      const res = await fetch(`/api/submissions/${submissionId}/pipeline`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pipeline_stage: newStage })
      });
      if (res.ok) {
        setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, pipeline_stage: newStage as any } : s));
        if (activeSubmissionModal && activeSubmissionModal.id === submissionId) {
          setActiveSubmissionModal(prev => prev ? { ...prev, pipeline_stage: newStage as any } : null);
        }
      }
    } catch (err) {
      console.error("Failed stage update:", err);
    }
  };

  // Filter & Sort
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.candidate_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.candidate_email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesJob = selectedJobId === 'All' || sub.job_id === selectedJobId;
    const matchesStage = selectedStage === 'All' || sub.pipeline_stage === selectedStage;

    return matchesSearch && matchesJob && matchesStage;
  }).sort((a, b) => {
    if (sortBy === 'score') return b.score_percentage - a.score_percentage;
    if (sortBy === 'time') return a.time_spent_seconds - b.time_spent_seconds;
    if (sortBy === 'date') return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    return 0;
  });

  const getCandidateProfile = (candidateId: string) => {
    return candidates.find(c => c.id === candidateId);
  };

  const getJobTitle = (jobId: string) => {
    return jobs.find(j => j.id === jobId)?.title || 'IT Technical Role';
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">IT Candidate Leaderboard & Rankings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Rank IT applicants by score percentage, skill analysis, and completion time.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl">
          <Award className="text-blue-600" size={18} />
          <span className="text-xs font-bold text-blue-900">{submissions.length} Total Evaluated Submissions</span>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search candidate name or email..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
            >
              <option value="All">All Jobs</option>
              {jobs.map(j => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>

            <select
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
            >
              <option value="All">All Pipeline Stages</option>
              <option value="test_taken">Test Taken</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="interview_scheduled">Interview Scheduled</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 border-blue-200"
            >
              <option value="score">Sort: Highest Score</option>
              <option value="time">Sort: Fastest Time</option>
              <option value="date">Sort: Latest Submission</option>
            </select>
          </div>
        </div>
      </div>

      {/* Rankings Table */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 font-semibold animate-pulse">
          Loading candidate rankings and evaluation logs...
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-2">
          <Users className="mx-auto text-slate-300" size={40} />
          <h3 className="text-base font-bold text-slate-800">No Candidates Found</h3>
          <p className="text-xs text-slate-500">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900 text-slate-200 font-bold">
                <tr>
                  <th className="p-4 w-16 text-center">Rank</th>
                  <th className="p-4">Candidate</th>
                  <th className="p-4">Job Position</th>
                  <th className="p-4">Score</th>
                  <th className="p-4">Skill Breakdown</th>
                  <th className="p-4">Time Taken</th>
                  <th className="p-4">Stage</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubmissions.map((sub, index) => {
                  const candProfile = getCandidateProfile(sub.candidate_id);
                  const isTop3 = index < 3;

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 text-center">
                        {isTop3 ? (
                          <div className={`w-7 h-7 rounded-full mx-auto flex items-center justify-center font-black text-white text-xs ${
                            index === 0 ? 'bg-amber-500 shadow-md shadow-amber-500/30' :
                            index === 1 ? 'bg-slate-400' : 'bg-amber-700'
                          }`}>
                            #{index + 1}
                          </div>
                        ) : (
                          <span className="font-bold text-slate-500">#{index + 1}</span>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0">
                            {sub.candidate_name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{sub.candidate_name}</div>
                            <div className="text-[11px] text-slate-400">{sub.candidate_email}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-semibold text-slate-700">
                        {getJobTitle(sub.job_id)}
                      </td>

                      <td className="p-4">
                        <span className={`text-sm font-black ${sub.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                          {sub.score_percentage}%
                        </span>
                        {sub.tab_switch_count > 0 && (
                          <div className="text-[10px] text-amber-600 font-bold flex items-center gap-0.5">
                            <ShieldAlert size={10} /> {sub.tab_switch_count} Tab Switches
                          </div>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {Object.entries(sub.skill_scores || {}).map(([sk, stat]: [string, any]) => (
                            <span key={sk} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 font-semibold rounded text-[10px]">
                              {sk}: {stat.percentage}%
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="p-4 text-slate-600 font-medium">
                        {Math.floor(sub.time_spent_seconds / 60)}m {sub.time_spent_seconds % 60}s
                      </td>

                      <td className="p-4">
                        <select
                          value={sub.pipeline_stage}
                          onChange={(e) => handleUpdateStage(sub.id, e.target.value)}
                          className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800"
                        >
                          <option value="test_taken">Test Taken</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="interview_scheduled">Interview Scheduled</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>

                      <td className="p-4 text-center">
                        <button
                          onClick={() => setActiveSubmissionModal(sub)}
                          className="px-3 py-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold rounded-lg text-xs"
                        >
                          Inspect CV & Test
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Candidate CV & Full Test Detail Modal */}
      {activeSubmissionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-600 uppercase">Recruiter Candidate Inspection</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 uppercase">
                    Score: {activeSubmissionModal.score_percentage}%
                  </span>
                </div>
                <h2 className="text-2xl font-black text-slate-900 mt-1">{activeSubmissionModal.candidate_name}</h2>
                <p className="text-xs text-slate-500">{activeSubmissionModal.candidate_email}</p>
              </div>
              <button onClick={() => setActiveSubmissionModal(null)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            {/* Candidate Resume Summary */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <h4 className="font-bold text-slate-800 flex items-center gap-1.5">
                <FileText size={16} className="text-blue-600" /> Candidate Resume & Skill Profile
              </h4>
              <p className="text-slate-600 leading-relaxed">
                {getCandidateProfile(activeSubmissionModal.candidate_id)?.resume_summary ||
                  "Senior IT developer with demonstrated experience in React, TypeScript, Node.js, and SQL databases."}
              </p>
            </div>

            {/* Detailed Skill Scores */}
            <div>
              <h4 className="font-bold text-slate-900 text-sm mb-2">Evaluated Skill Matrix</h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(activeSubmissionModal.skill_scores || {}).map(([sk, stat]: [string, any]) => (
                  <div key={sk} className="p-3 bg-slate-50 border rounded-xl text-xs">
                    <div className="flex justify-between font-bold mb-1">
                      <span>{sk}</span>
                      <span className="text-blue-600">{stat.percentage}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600" style={{ width: `${stat.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Proctored Logs */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex justify-between">
              <span>Proctoring Record: {activeSubmissionModal.tab_switch_count} Tab Switches Detected</span>
              <span>Time Spent: {Math.floor(activeSubmissionModal.time_spent_seconds / 60)}m</span>
            </div>

            {/* Quick Pipeline Status Update */}
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
              <div className="text-xs font-bold text-slate-700">Update Hiring Stage:</div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleUpdateStage(activeSubmissionModal.id, 'shortlisted')}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700"
                >
                  Shortlist Candidate
                </button>
                <button
                  onClick={() => handleUpdateStage(activeSubmissionModal.id, 'interview_scheduled')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700"
                >
                  Schedule Interview
                </button>
                <button
                  onClick={() => handleUpdateStage(activeSubmissionModal.id, 'rejected')}
                  className="px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700"
                >
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
