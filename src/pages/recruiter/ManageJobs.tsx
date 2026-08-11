import React, { useState, useEffect } from 'react';
import { Job, Assessment } from '../../types';
import { Layers, Plus, Edit2, Trash2, CheckCircle2, XCircle, Briefcase, Sparkles, MapPin, DollarSign } from 'lucide-react';

export default function ManageJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // New Job Form State
  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote');
  const [type, setType] = useState<'Full-time' | 'Part-time' | 'Contract' | 'Remote'>('Full-time');
  const [level, setLevel] = useState<'Junior' | 'Mid' | 'Senior' | 'Lead'>('Senior');
  const [salary, setSalary] = useState('$130,000 - $160,000');
  const [description, setDescription] = useState('');
  const [requirementsInput, setRequirementsInput] = useState('5+ years React and TypeScript\nExperience with Express REST APIs\nPostgreSQL performance tuning');
  const [skillsInput, setSkillsInput] = useState('React, TypeScript, Node.js, PostgreSQL');
  const [linkedAssessmentId, setLinkedAssessmentId] = useState('');

  useEffect(() => {
    fetchJobsAndAssessments();
  }, []);

  async function fetchJobsAndAssessments() {
    try {
      setLoading(true);
      const [jRes, aRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/assessments')
      ]);
      const jobsData = await jRes.json();
      const assData = await aRes.json();
      setJobs(jobsData || []);
      setAssessments(assData || []);
    } catch (err) {
      console.error("Error loading jobs:", err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateJob = async () => {
    if (!title.trim()) return alert("Please enter job title");

    const reqs = requirementsInput.split('\n').map(r => r.trim()).filter(Boolean);
    const sks = skillsInput.split(',').map(s => s.trim()).filter(Boolean);

    try {
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recruiter_name: 'Elena Rostova',
          company_name: 'TechCorp Solutions',
          title,
          department,
          location,
          type,
          experience_level: level,
          salary_range: salary,
          description: description || `We are looking for a talented ${title} to join our tech team.`,
          requirements: reqs,
          required_skills: sks,
          assessment_id: linkedAssessmentId || undefined
        })
      });

      if (res.ok) {
        const newJob = await res.json();
        setJobs(prev => [newJob, ...prev]);
        setShowCreateModal(false);
        // Reset
        setTitle('');
      }
    } catch (err) {
      console.error("Failed creating job:", err);
    }
  };

  const handleToggleStatus = async (jobId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setJobs(prev => prev.map(j => j.id === jobId ? { ...j, status: newStatus as any } : j));
      }
    } catch (err) {
      console.error("Error updating job status:", err);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job listing?")) return;
    try {
      const res = await fetch(`/api/jobs/${jobId}`, { method: 'DELETE' });
      if (res.ok) {
        setJobs(prev => prev.filter(j => j.id !== jobId));
      }
    } catch (err) {
      console.error("Error deleting job:", err);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Job Listings</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create IT job postings and link them to job-specific MCQ skill evaluations.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
        >
          <Plus size={16} /> Create New IT Job Listing
        </button>
      </div>

      {/* Jobs Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-400 font-semibold animate-pulse">
          Loading job listings...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {jobs.map((job) => {
            const linkedAss = assessments.find(a => a.id === job.assessment_id || a.job_id === job.id);

            return (
              <div key={job.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        job.status === 'open' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {job.status}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">{job.department}</span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleStatus(job.id, job.status)}
                      className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
                    >
                      {job.status === 'open' ? 'Close Job' : 'Re-open'}
                    </button>
                    <button
                      onClick={() => handleDeleteJob(job.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">{job.description}</p>

                <div className="flex flex-wrap gap-1">
                  {job.required_skills?.map(sk => (
                    <span key={sk} className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-semibold">
                      {sk}
                    </span>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>{job.location} • {job.salary_range}</span>
                  <span className="font-bold text-blue-600">
                    {linkedAss ? `Linked: ${linkedAss.title}` : 'No Assessment Linked'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Job Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 md:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <h3 className="text-xl font-bold text-slate-900">Create New IT Job Opening</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Engineer (React & TS)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Experience Level</label>
                  <select
                    value={level}
                    onChange={(e: any) => setLevel(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                  >
                    <option value="Junior">Junior</option>
                    <option value="Mid">Mid Level</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Lead Architect</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Salary Range</label>
                  <input
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Job Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role responsibilities..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Requirements (One per line)</label>
                <textarea
                  rows={3}
                  value={requirementsInput}
                  onChange={(e) => setRequirementsInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Required Technical Skills (Comma separated)</label>
                <input
                  type="text"
                  value={skillsInput}
                  onChange={(e) => setSkillsInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Link to MCQ Assessment</label>
                <select
                  value={linkedAssessmentId}
                  onChange={(e) => setLinkedAssessmentId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-semibold"
                >
                  <option value="">No Linked Assessment (Create later)</option>
                  {assessments.map(a => (
                    <option key={a.id} value={a.id}>{a.title} ({a.duration_minutes}m)</option>
                  ))}
                </select>
              </div>

            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateJob}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
              >
                Publish Job Listing
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
