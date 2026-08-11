import React, { useState, useEffect } from 'react';
import { Job, Question, Assessment } from '../../types';
import { Sparkles, Plus, Trash2, Save, CheckCircle2, Clock, Award, HelpCircle, AlertCircle, Bot } from 'lucide-react';

export default function CreateAssessment() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [passingScore, setPassingScore] = useState(70);
  const [negativeMarking, setNegativeMarking] = useState(false);
  const [randomizeQuestions, setRandomizeQuestions] = useState(true);

  // Questions State
  const [questions, setQuestions] = useState<Partial<Question>[]>([]);

  // AI Generator Parameters State
  const [aiJobTitle, setAiJobTitle] = useState('Senior Full Stack Engineer');
  const [aiSkills, setAiSkills] = useState('React, TypeScript, Node.js, PostgreSQL');
  const [aiNumQuestions, setAiNumQuestions] = useState(5);
  const [aiDifficulty, setAiDifficulty] = useState('mix');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiSuccessMessage, setAiSuccessMessage] = useState('');

  const [publishSuccess, setPublishSuccess] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    try {
      setLoadingJobs(true);
      const res = await fetch('/api/jobs');
      const data = await res.json();
      setJobs(data || []);
      if (data && data.length > 0) {
        setSelectedJobId(data[0].id);
        setTitle(`${data[0].title} Skill Assessment`);
        setDescription(`Technical evaluation for ${data[0].title} candidate selection.`);
      }
    } catch (err) {
      console.error("Error loading jobs:", err);
    } finally {
      setLoadingJobs(false);
    }
  }

  const handleJobSelect = (jobId: string) => {
    setSelectedJobId(jobId);
    const found = jobs.find(j => j.id === jobId);
    if (found) {
      setTitle(`${found.title} Technical Assessment`);
      setDescription(`Evaluation covering ${found.required_skills?.join(', ') || 'required skills'}.`);
      setAiJobTitle(found.title);
      setAiSkills(found.required_skills?.join(', ') || 'React, Node.js, TypeScript');
    }
  };

  // Trigger Gemini AI Generation
  const handleGenerateAiQuestions = async () => {
    setIsGeneratingAi(true);
    setAiSuccessMessage('');

    try {
      const skillArray = aiSkills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/ai/generate-mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: aiJobTitle,
          skills: skillArray,
          numQuestions: aiNumQuestions,
          difficulty: aiDifficulty
        })
      });

      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(prev => [...prev, ...data.questions]);
        setAiSuccessMessage(`Gemini AI generated ${data.questions.length} job-specific MCQs successfully!`);
      }
    } catch (err) {
      console.error("AI Generation Failed:", err);
      alert("Failed to generate AI questions. Please check connection.");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAddManualQuestion = () => {
    setQuestions(prev => [
      ...prev,
      {
        question_text: '',
        options: ['', '', '', ''],
        correct_option: 0,
        difficulty: 'medium',
        skill_tag: aiSkills.split(',')[0] || 'General IT',
        explanation: '',
        points: 1
      }
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpdateQuestion = (index: number, updatedFields: Partial<Question>) => {
    setQuestions(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...updatedFields };
      return next;
    });
  };

  const handleUpdateOption = (qIdx: number, optIdx: number, val: string) => {
    setQuestions(prev => {
      const next = [...prev];
      const opts = [...(next[qIdx].options || ['', '', '', ''])];
      opts[optIdx] = val;
      next[qIdx].options = opts;
      return next;
    });
  };

  const handleSaveAssessment = async () => {
    if (!title.trim()) return alert("Assessment title required");
    if (questions.length === 0) return alert("Please add at least 1 question to publish assessment");

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question_text?.trim()) return alert(`Question ${i + 1} text is empty`);
      if (!q.options || q.options.some(o => !o.trim())) return alert(`Question ${i + 1} has empty options`);
    }

    try {
      const selectedJob = jobs.find(j => j.id === selectedJobId);
      const res = await fetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          job_id: selectedJobId || undefined,
          job_title: selectedJob?.title || aiJobTitle,
          title,
          description,
          duration_minutes: durationMinutes,
          passing_score: passingScore,
          negative_marking: negativeMarking,
          negative_points_per_wrong: negativeMarking ? 0.25 : 0,
          randomize_questions: randomizeQuestions,
          questions
        })
      });

      if (res.ok) {
        setPublishSuccess(true);
        setTimeout(() => setPublishSuccess(false), 4000);
      }
    } catch (err) {
      console.error("Failed saving assessment:", err);
      alert("Error saving assessment.");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
      
      {/* Top Bar */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">MCQ Assessment Creator</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Design job-matched technical tests manually or auto-generate with Gemini AI.
          </p>
        </div>

        <button
          onClick={handleSaveAssessment}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
        >
          <Save size={16} /> Publish Assessment
        </button>
      </div>

      {publishSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 size={18} className="text-emerald-600" />
          Assessment published successfully and linked to job opening! Candidates can now take this test.
        </div>
      )}

      {/* Main Form Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Assessment Settings & AI Generator (1 Col) */}
        <div className="space-y-6">
          
          {/* AI MCQ Generator Box */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl border border-indigo-800/60 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-amber-300 font-extrabold text-xs uppercase tracking-wider">
              <Sparkles size={16} /> Gemini AI MCQ Generator
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Auto-generate job-specific technical questions with options, answer keys, and explanations.
            </p>

            <div className="space-y-3 text-xs pt-2">
              <div>
                <label className="block text-slate-300 font-bold mb-1">Target Job Title</label>
                <input
                  type="text"
                  value={aiJobTitle}
                  onChange={(e) => setAiJobTitle(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Target Skills (Comma Separated)</label>
                <input
                  type="text"
                  value={aiSkills}
                  onChange={(e) => setAiSkills(e.target.value)}
                  className="w-full p-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Count</label>
                  <select
                    value={aiNumQuestions}
                    onChange={(e) => setAiNumQuestions(Number(e.target.value))}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold"
                  >
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                    <option value={8}>8 Questions</option>
                    <option value={10}>10 Questions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">Difficulty</label>
                  <select
                    value={aiDifficulty}
                    onChange={(e) => setAiDifficulty(e.target.value)}
                    className="w-full p-2 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold"
                  >
                    <option value="mix">Balanced Mix</option>
                    <option value="easy">Easy Only</option>
                    <option value="medium">Medium Only</option>
                    <option value="hard">Hard Only</option>
                  </select>
                </div>
              </div>

              <button
                disabled={isGeneratingAi}
                onClick={handleGenerateAiQuestions}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGeneratingAi ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Generating AI MCQs...
                  </>
                ) : (
                  <>
                    <Bot size={16} /> Generate MCQs with Gemini AI
                  </>
                )}
              </button>

              {aiSuccessMessage && (
                <p className="text-[11px] text-emerald-400 font-bold text-center pt-1 animate-fadeIn">
                  {aiSuccessMessage}
                </p>
              )}
            </div>
          </div>

          {/* Assessment General Settings */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
              Assessment Configuration
            </h3>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Linked Job Position</label>
              <select
                value={selectedJobId}
                onChange={(e) => handleJobSelect(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-semibold text-slate-800"
              >
                <option value="">Standalone Assessment (Unlinked)</option>
                {jobs.map(j => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Assessment Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior React & TypeScript Technical Assessment"
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Time Limit (Minutes)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Passing Threshold (%)</label>
                <input
                  type="number"
                  value={passingScore}
                  onChange={(e) => setPassingScore(Number(e.target.value))}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={negativeMarking}
                  onChange={(e) => setNegativeMarking(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="font-bold text-slate-700">Enable Negative Marking (-0.25 pts)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={randomizeQuestions}
                  onChange={(e) => setRandomizeQuestions(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500"
                />
                <span className="font-bold text-slate-700">Randomize Question Sequence</span>
              </label>
            </div>

          </div>

        </div>

        {/* Right Column: Question Builder List (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-sm font-bold text-slate-800">
              Questions Included ({questions.length})
            </span>

            <button
              onClick={handleAddManualQuestion}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              <Plus size={14} /> Add Manual Question
            </button>
          </div>

          {questions.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-2xl border border-dashed border-slate-300 space-y-3">
              <HelpCircle className="mx-auto text-slate-300" size={40} />
              <h3 className="text-base font-bold text-slate-800">No Questions Added Yet</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Use the <span className="font-bold text-indigo-600">Gemini AI Generator</span> on the left or click <span className="font-bold text-slate-800">Add Manual Question</span> above to start building your MCQ test.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, qIdx) => (
                <div key={qIdx} className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <span className="font-extrabold text-xs text-blue-600 uppercase">
                      Question #{qIdx + 1}
                    </span>

                    <div className="flex items-center gap-3">
                      <select
                        value={q.difficulty || 'medium'}
                        onChange={(e: any) => handleUpdateQuestion(qIdx, { difficulty: e.target.value })}
                        className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-bold"
                      >
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Skill Tag (e.g. React)"
                        value={q.skill_tag || ''}
                        onChange={(e) => handleUpdateQuestion(qIdx, { skill_tag: e.target.value })}
                        className="p-1 bg-slate-50 border border-slate-200 rounded text-xs font-semibold w-28"
                      />

                      <button
                        onClick={() => handleRemoveQuestion(qIdx)}
                        className="text-red-400 hover:text-red-600 p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Enter question text here..."
                    value={q.question_text || ''}
                    onChange={(e) => handleUpdateQuestion(qIdx, { question_text: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  {/* 4 Choices Grid */}
                  <div className="space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                      Options (Select radio button for correct answer key):
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {(q.options || ['', '', '', '']).map((optVal, oIdx) => (
                        <div
                          key={oIdx}
                          className={`flex items-center gap-2 p-2 rounded-xl border transition-all ${
                            q.correct_option === oIdx
                              ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-300'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`correct-${qIdx}`}
                            checked={q.correct_option === oIdx}
                            onChange={() => handleUpdateQuestion(qIdx, { correct_option: oIdx })}
                            className="text-emerald-600 focus:ring-emerald-500"
                          />
                          <span className="font-bold text-xs text-slate-600 w-4">
                            {String.fromCharCode(65 + oIdx)}.
                          </span>
                          <input
                            type="text"
                            placeholder={`Option ${String.fromCharCode(65 + oIdx)}...`}
                            value={optVal}
                            onChange={(e) => handleUpdateOption(qIdx, oIdx, e.target.value)}
                            className="w-full bg-transparent border-none text-xs font-medium focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">Answer Explanation (Optional)</label>
                    <input
                      type="text"
                      placeholder="Explain why this choice is correct..."
                      value={q.explanation || ''}
                      onChange={(e) => handleUpdateQuestion(qIdx, { explanation: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
