import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserCheck, FileText, Upload, Sparkles, CheckCircle, Save, Plus, X, Award } from 'lucide-react';

export default function CandidateProfile() {
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.full_name || '');
  const [headline, setHeadline] = useState(user?.headline || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [expYears, setExpYears] = useState(user?.experience_years || 3);
  const [skills, setSkills] = useState<string[]>(user?.skills || ['React', 'TypeScript', 'Node.js']);
  const [newSkillInput, setNewSkillInput] = useState('');
  
  const [resumeName, setResumeName] = useState(user?.resume_name || '');
  const [resumeSummary, setResumeSummary] = useState(user?.resume_summary || '');
  const [pastedCvText, setPastedCvText] = useState('');

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !skills.includes(newSkillInput.trim())) {
      setSkills([...skills, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skToRemove: string) => {
    setSkills(skills.filter(sk => sk !== skToRemove));
  };

  const handleSimulateResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeName(file.name);
      setResumeSummary(`Parsed CV (${file.name}): Specialized IT candidate with ${expYears} years in ${skills.slice(0, 3).join(', ')}. Demonstrated experience in high-availability web applications and clean code architecture.`);
    }
  };

  const handleParsePastedCv = () => {
    if (!pastedCvText.trim()) return;
    setResumeName('Uploaded_Candidate_Resume.pdf');
    setResumeSummary(`AI Parsed Summary: ${pastedCvText.slice(0, 250)}...`);
    
    // Auto detect skills
    const commonTech = ['React', 'TypeScript', 'Node.js', 'Python', 'PostgreSQL', 'Docker', 'AWS', 'GraphQL', 'Tailwind', 'System Design'];
    const detected = commonTech.filter(tech => pastedCvText.toLowerCase().includes(tech.toLowerCase()));
    if (detected.length > 0) {
      const merged = Array.from(new Set([...skills, ...detected]));
      setSkills(merged);
    }
  };

  const handleSave = () => {
    updateProfile({
      full_name: fullName,
      headline,
      phone,
      location,
      experience_years: expYears,
      skills,
      resume_name: resumeName,
      resume_summary: resumeSummary
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      
      {/* Title */}
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white text-2xl font-black shadow-lg shadow-emerald-500/20">
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="Candidate" className="w-full h-full object-cover rounded-2xl" />
            ) : (
              <UserCheck size={28} />
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{fullName || 'Candidate Profile'}</h1>
            <p className="text-xs text-slate-500">{user?.email} • {headline || 'IT Specialist'}</p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all shadow-md flex items-center gap-2"
        >
          <Save size={16} /> Save Profile
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle size={18} className="text-emerald-600" />
          Profile and technical skill settings saved successfully!
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Basic Information */}
        <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <UserCheck size={18} className="text-blue-600" /> Personal & Professional Info
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Headline / Role Title</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Senior Frontend TypeScript & React Engineer"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Years of IT Experience</label>
              <input
                type="number"
                value={expYears}
                onChange={(e) => setExpYears(Number(e.target.value))}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Location</label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="San Francisco, CA / Remote"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Technical Skills Tag Manager */}
          <div className="pt-4 border-t border-slate-100">
            <label className="block text-xs font-bold text-slate-700 mb-2">Technical Skill Tags</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map((sk) => (
                <span key={sk} className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-semibold">
                  {sk}
                  <button onClick={() => handleRemoveSkill(sk)} className="text-blue-400 hover:text-blue-600">
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                placeholder="Add skill tag (e.g. GraphQL, Kubernetes)..."
                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={handleAddSkill}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-1"
              >
                <Plus size={14} /> Add
              </button>
            </div>
          </div>
        </div>

        {/* Resume & CV Parser Section */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
          <h3 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <FileText size={18} className="text-emerald-600" /> Resume / CV Management
          </h3>

          {/* File Upload Box */}
          <div className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-3 bg-slate-50/50 hover:bg-slate-50 hover:border-emerald-400 transition-all relative">
            <Upload className="mx-auto text-emerald-600" size={32} />
            <div>
              <p className="text-xs font-bold text-slate-800">Upload Resume PDF or Word</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Drag & drop file or browse</p>
            </div>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleSimulateResumeUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          {resumeName && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-1">
              <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle size={14} /> Attached CV: {resumeName}
              </div>
              <p className="text-[11px] text-emerald-700 leading-tight">{resumeSummary}</p>
            </div>
          )}

          {/* Text Paste Parser Option */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <label className="block text-xs font-bold text-slate-700">Or Paste Resume Text (AI Parser)</label>
            <textarea
              rows={4}
              value={pastedCvText}
              onChange={(e) => setPastedCvText(e.target.value)}
              placeholder="Paste your CV text here to automatically extract skills and headline..."
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleParsePastedCv}
              className="w-full py-2 bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <Sparkles size={14} className="text-amber-500" /> Auto-Extract Skills from Text
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
