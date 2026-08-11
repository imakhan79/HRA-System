import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Submission } from '../../types';
import { FileCheck, Award, Clock, ChevronRight, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

interface MyHistoryProps {
  onViewSubmission: (sub: Submission) => void;
}

export default function MyHistory({ onViewSubmission }: MyHistoryProps) {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMySubmissions();
  }, [user?.id]);

  async function fetchMySubmissions() {
    try {
      setLoading(true);
      const res = await fetch(`/api/submissions?candidate_id=${user?.id}`);
      const data = await res.json();
      setSubmissions(data || []);
    } catch (err) {
      console.error("Error fetching candidate submissions:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Assessment History & Verified Scores</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track your past MCQ test results, skill scores, and recruiter evaluation stages.
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 px-4 py-2 rounded-xl text-center">
          <span className="text-xl font-black text-blue-600">{submissions.length}</span>
          <p className="text-[11px] text-blue-700 font-semibold">Tests Completed</p>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400 font-semibold animate-pulse">
          Loading assessment history...
        </div>
      ) : submissions.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
          <FileCheck className="mx-auto text-slate-300" size={48} />
          <h3 className="text-lg font-bold text-slate-800">No Assessment History Found</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            You haven't completed any MCQ assessments yet. Browse active IT job listings to take your first skill evaluation.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {submissions.map((sub) => (
            <div
              key={sub.id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase flex items-center gap-1 ${
                    sub.passed
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-red-100 text-red-800 border-red-300'
                  }`}>
                    {sub.passed ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {sub.passed ? 'PASSED' : 'FAILED'}
                  </span>

                  <span className="text-xs text-slate-500 font-medium">
                    {new Date(sub.created_at).toLocaleDateString()}
                  </span>

                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 uppercase">
                    Stage: {sub.pipeline_stage.replace('_', ' ')}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  Submission ID: <span className="font-mono text-blue-600">{sub.id}</span>
                </h3>

                <div className="flex flex-wrap gap-2 pt-1">
                  {Object.entries(sub.skill_scores || {}).map(([sk, stat]: [string, any]) => (
                    <span key={sk} className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700">
                      {sk}: {stat.percentage}%
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-6 shrink-0 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="text-right">
                  <div className={`text-2xl font-black ${sub.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                    {sub.score_percentage}%
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">
                    {Math.floor(sub.time_spent_seconds / 60)}m {sub.time_spent_seconds % 60}s
                  </div>
                </div>

                <button
                  onClick={() => onViewSubmission(sub)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
                >
                  View Details <ChevronRight size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
