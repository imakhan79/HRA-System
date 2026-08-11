import React, { useState, useEffect } from 'react';
import { Job, Assessment } from '../../types';
import { Search, Briefcase, MapPin, DollarSign, Clock, ChevronRight, Award, Sparkles, Filter, CheckCircle2 } from 'lucide-react';

interface JobBoardProps {
  onSelectAssessment: (assessmentId: string, jobId: string) => void;
}

export default function JobBoard({ onSelectAssessment }: JobBoardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  useEffect(() => {
    fetchJobsAndAssessments();
  }, []);

  async function fetchJobsAndAssessments() {
    try {
      setLoading(true);
      const [jobsRes, assRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/assessments')
      ]);
      const jobsData = await jobsRes.json();
      const assData = await assRes.json();
      setJobs(jobsData || []);
      setAssessments(assData || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
    } finally {
      setLoading(false);
    }
  }

  const allSkills = Array.from(
    new Set(jobs.flatMap(j => j.required_skills || []))
  );

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSkill = selectedSkill === 'All' || (job.required_skills && job.required_skills.includes(selectedSkill));
    const matchesLevel = selectedLevel === 'All' || job.experience_level === selectedLevel;

    return matchesSearch && matchesSkill && matchesLevel;
  });

  const getAssessmentForJob = (job: Job) => {
    if (job.assessment_id) {
      return assessments.find(a => a.id === job.assessment_id);
    }
    return assessments.find(a => a.job_id === job.id);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header & Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 md:p-8 shadow-xl border border-indigo-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 mb-3">
            <Sparkles size={14} className="text-amber-400" /> Skill-Verified IT Job Board
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Prove Your Skills & Get Hired</h1>
          <p className="text-slate-300 text-sm md:text-base mt-2 max-w-2xl leading-relaxed">
            Apply directly to open developer roles by completing job-matched MCQ technical assessments. Auto-evaluated code and skill scores place you directly in front of engineering recruiters.
          </p>
        </div>
        <div className="bg-slate-800/80 border border-slate-700/80 p-4 rounded-xl text-center shrink-0 w-full md:w-auto">
          <div className="text-2xl font-black text-emerald-400">{jobs.length}</div>
          <div className="text-xs text-slate-400 font-medium">Active IT Positions</div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 md:p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by job title, stack (e.g. React, Node.js, Docker), or company..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-3 shrink-0">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Levels</option>
              <option value="Junior">Junior</option>
              <option value="Mid">Mid Level</option>
              <option value="Senior">Senior</option>
              <option value="Lead">Lead Architect</option>
            </select>

            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Tech Skills</option>
              {allSkills.map(sk => (
                <option key={sk} value={sk}>{sk}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Skill Tags */}
        <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 scrollbar-none">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Filter size={12} /> Popular:
          </span>
          {['All', 'React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'].map((sk) => (
            <button
              key={sk}
              onClick={() => setSelectedSkill(sk)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all shrink-0 ${
                selectedSkill === sk
                  ? 'bg-blue-600 text-white font-semibold shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {sk}
            </button>
          ))}
        </div>
      </div>

      {/* Jobs List */}
      {loading ? (
        <div className="py-12 text-center text-slate-500 font-semibold animate-pulse">
          Loading active IT jobs and assessments...
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 space-y-3">
          <Briefcase className="mx-auto text-slate-300" size={48} />
          <h3 className="text-lg font-bold text-slate-800">No jobs match your criteria</h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Try adjusting your search keywords or clearing filters to see all open positions.
          </p>
          <button
            onClick={() => { setSearchTerm(''); setSelectedSkill('All'); setSelectedLevel('All'); }}
            className="px-4 py-2 bg-blue-50 text-blue-600 rounded-xl text-xs font-bold hover:bg-blue-100 transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6">
          {filteredJobs.map((job) => {
            const ass = getAssessmentForJob(job);
            return (
              <div
                key={job.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-sm hover:shadow-md transition-all space-y-4 group"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-500">{job.company_name}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                        {job.type}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {job.experience_level}
                      </span>
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      onClick={() => setSelectedJob(job)}
                      className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors"
                    >
                      View Details
                    </button>

                    {ass ? (
                      <button
                        onClick={() => onSelectAssessment(ass.id, job.id)}
                        className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-md shadow-blue-500/20 flex items-center gap-2"
                      >
                        Apply & Start Assessment <ChevronRight size={16} />
                      </button>
                    ) : (
                      <button
                        disabled
                        className="px-4 py-2 bg-slate-100 text-slate-400 rounded-xl text-xs font-semibold cursor-not-allowed"
                      >
                        Assessment Pending
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                  {job.description}
                </p>

                {/* Job Metadata & Skills */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {job.required_skills?.map((sk) => (
                      <span key={sk} className="px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-[11px] font-semibold border border-slate-200/60">
                        {sk}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1"><MapPin size={14} className="text-slate-400" /> {job.location}</span>
                    <span className="flex items-center gap-1"><DollarSign size={14} className="text-emerald-500" /> {job.salary_range}</span>
                    {ass && (
                      <span className="flex items-center gap-1 text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">
                        <Award size={14} /> {ass.duration_minutes}m Test ({ass.total_questions || ass.questions?.length || 5} MCQs)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Job Detail Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">{selectedJob.company_name}</span>
                <h2 className="text-2xl font-black text-slate-900 mt-0.5">{selectedJob.title}</h2>
                <div className="flex gap-2 mt-2 text-xs text-slate-500">
                  <span>{selectedJob.location}</span> • <span>{selectedJob.salary_range}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 mb-1">About the Role</h4>
                <p className="leading-relaxed text-slate-600">{selectedJob.description}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">Technical Requirements</h4>
                <ul className="space-y-1.5 text-slate-600">
                  {selectedJob.requirements?.map((req, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-blue-600 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 mb-2">Skills Assessed in Test</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedJob.required_skills?.map(sk => (
                    <span key={sk} className="px-3 py-1 bg-blue-50 text-blue-700 font-semibold rounded-lg text-xs border border-blue-200">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Close
              </button>
              {getAssessmentForJob(selectedJob) && (
                <button
                  onClick={() => {
                    const ass = getAssessmentForJob(selectedJob);
                    if (ass) {
                      setSelectedJob(null);
                      onSelectAssessment(ass.id, selectedJob.id);
                    }
                  }}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-md flex items-center gap-2"
                >
                  Start Candidate Assessment <ChevronRight size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
