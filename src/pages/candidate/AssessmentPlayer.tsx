import React, { useState, useEffect } from 'react';
import { Assessment, Question, Submission } from '../../types';
import { Timer, AlertTriangle, ChevronLeft, ChevronRight, Bookmark, CheckCircle2, ShieldAlert, Send } from 'lucide-react';

interface AssessmentPlayerProps {
  assessmentId: string;
  jobId?: string;
  onComplete: (submission: Submission) => void;
  onCancel: () => void;
}

export default function AssessmentPlayer({ assessmentId, onComplete, onCancel }: AssessmentPlayerProps) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [tabSwitches, setTabSwitches] = useState<number>(0);
  const [showTabWarning, setShowTabWarning] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    fetchAssessmentDetails();
  }, [assessmentId]);

  async function fetchAssessmentDetails() {
    try {
      setLoading(true);
      const res = await fetch(`/api/assessments/${assessmentId}`);
      if (!res.ok) throw new Error("Assessment not found");
      const data: Assessment = await res.json();
      setAssessment(data);

      let qList = data.questions || [];
      if (data.randomize_questions) {
        qList = [...qList].sort(() => Math.random() - 0.5);
      }
      setQuestions(qList);
      setTimeLeft((data.duration_minutes || 15) * 60);
    } catch (err) {
      console.error("Error fetching assessment:", err);
    } finally {
      setLoading(false);
    }
  }

  // Timer countdown
  useEffect(() => {
    if (loading || !assessment || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleAutoSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, assessment, timeLeft]);

  // Tab switch anti-cheat detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitches(prev => prev + 1);
        setShowTabWarning(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const toggleFlag = (questionId: string) => {
    setFlagged(prev => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleAutoSubmit = () => {
    handleSubmitTest();
  };

  const handleSubmitTest = async () => {
    if (isSubmitting || !assessment) return;
    setIsSubmitting(true);

    const totalDurationSeconds = (assessment.duration_minutes || 15) * 60;
    const timeSpent = Math.max(0, totalDurationSeconds - timeLeft);

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          assessment_id: assessment.id,
          answers,
          time_spent_seconds: timeSpent,
          tab_switch_count: tabSwitches
        })
      });

      const submission: Submission = await res.json();
      onComplete(submission);
    } catch (err) {
      console.error("Failed to submit assessment:", err);
      alert("Submission error. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (loading || !assessment) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-300">Initializing Proctored Assessment Engine...</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const isTimeCritical = timeLeft < 120; // less than 2 mins

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      
      {/* Top Proctored Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-black text-white text-sm shadow-md">
            IQ
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white leading-tight">{assessment.title}</h2>
            <p className="text-xs text-slate-400">{assessment.job_title || 'IT Technical Candidate Test'}</p>
          </div>
        </div>

        {/* Tab Switch Warning Badge */}
        {tabSwitches > 0 && (
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-400 px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 animate-pulse">
            <ShieldAlert size={14} />
            <span>Anti-Cheat Warning: {tabSwitches} Tab Switch{tabSwitches > 1 ? 'es' : ''} Recorded</span>
          </div>
        )}

        {/* Countdown Timer */}
        <div className="flex items-center gap-4">
          <div className={`px-4 py-2 rounded-xl border font-mono text-base font-extrabold flex items-center gap-2 transition-all ${
            isTimeCritical
              ? 'bg-red-500/20 text-red-400 border-red-500/50 animate-pulse'
              : 'bg-slate-800 text-slate-200 border-slate-700'
          }`}>
            <Timer size={18} className={isTimeCritical ? 'text-red-400' : 'text-blue-400'} />
            <span>{formatTimer(timeLeft)}</span>
          </div>

          <button
            onClick={() => setShowSubmitModal(true)}
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
          >
            Submit Test <Send size={14} />
          </button>
        </div>
      </header>

      {/* Tab Switch Popup Notification */}
      {showTabWarning && (
        <div className="bg-amber-500 text-slate-950 px-6 py-2 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} />
            <span>Proctor Alert: Leaving or switching tabs is flagged in the official recruiter audit log!</span>
          </div>
          <button onClick={() => setShowTabWarning(false)} className="underline hover:text-slate-800">
            Acknowledge
          </button>
        </div>
      )}

      {/* Main Body Grid */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left: Question Card (3 Cols) */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-6 shadow-2xl">
            
            {/* Question Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-blue-600/20 text-blue-400 border border-blue-500/30 rounded-lg text-xs font-bold">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border uppercase ${
                  currentQ.difficulty === 'hard' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                  currentQ.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                  'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}>
                  {currentQ.difficulty}
                </span>
                <span className="text-xs font-medium text-slate-400 px-2 py-0.5 bg-slate-800 rounded">
                  Tag: {currentQ.skill_tag}
                </span>
              </div>

              <button
                onClick={() => toggleFlag(currentQ.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  flagged[currentQ.id]
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-slate-800 text-slate-400 hover:text-white border border-slate-700'
                }`}
              >
                <Bookmark size={14} className={flagged[currentQ.id] ? 'fill-amber-400' : ''} />
                {flagged[currentQ.id] ? 'Flagged' : 'Flag for Review'}
              </button>
            </div>

            {/* Question Text */}
            <h3 className="text-xl md:text-2xl font-bold text-white leading-relaxed">
              {currentQ.question_text}
            </h3>

            {/* MCQ Options */}
            <div className="space-y-3 pt-2">
              {currentQ.options.map((optText, oIdx) => {
                const isSelected = answers[currentQ.id] === oIdx;
                const optionLabel = String.fromCharCode(65 + oIdx);

                return (
                  <button
                    key={oIdx}
                    onClick={() => handleSelectOption(currentQ.id, oIdx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-4 ${
                      isSelected
                        ? 'bg-blue-600/20 border-blue-500 text-white ring-2 ring-blue-500/50 shadow-lg'
                        : 'bg-slate-800/60 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 border transition-colors ${
                      isSelected
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}>
                      {optionLabel}
                    </span>
                    <span className="text-sm font-medium leading-relaxed">{optText}</span>
                  </button>
                );
              })}
            </div>

          </div>

          {/* Navigation Control Footer */}
          <div className="flex items-center justify-between pt-2">
            <button
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex(prev => prev - 1)}
              className="px-5 py-2.5 bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <ChevronLeft size={16} /> Previous
            </button>

            <span className="text-xs text-slate-500 font-medium hidden sm:inline">
              Answered {answeredCount} of {questions.length} questions
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                onClick={() => setCurrentIndex(prev => prev + 1)}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
              >
                Next <ChevronRight size={16} />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitModal(true)}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
              >
                Submit Test <CheckCircle2 size={16} />
              </button>
            )}
          </div>

        </div>

        {/* Right: Question Palette & Status Sidebar (1 Col) */}
        <div className="space-y-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h4 className="text-sm font-extrabold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Question Palette
            </h4>

            {/* Grid Palette */}
            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[q.id] !== undefined;
                const isFlagged = flagged[q.id];

                let bgClass = 'bg-slate-800 border-slate-700 text-slate-400';
                if (isCurrent) {
                  bgClass = 'bg-blue-600 border-blue-400 text-white ring-2 ring-blue-500/50';
                } else if (isAnswered) {
                  bgClass = 'bg-emerald-600/30 border-emerald-500/50 text-emerald-300';
                } else if (isFlagged) {
                  bgClass = 'bg-amber-500/30 border-amber-500/50 text-amber-300';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-10 rounded-xl font-bold text-xs border transition-all flex items-center justify-center relative ${bgClass}`}
                  >
                    {idx + 1}
                    {isFlagged && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-400"></span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="space-y-2 pt-4 border-t border-slate-800 text-xs text-slate-400 font-medium">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-blue-600 border border-blue-400"></span> Current
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-600/40 border border-emerald-500"></span> Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500/40 border border-amber-500"></span> Flagged
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-800 border border-slate-700"></span> Unanswered
              </div>
            </div>

          </div>

          {/* Test Metadata Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-xs text-slate-400 space-y-2">
            <p className="font-bold text-slate-300">Passing Threshold: {assessment.passing_score}%</p>
            {assessment.negative_marking && (
              <p className="text-amber-400">⚠️ Negative marking active (-0.25 pts per wrong answer)</p>
            )}
            <p>Proctored environment. All tab switches are logged for recruiter review.</p>
          </div>

        </div>

      </div>

      {/* Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 text-slate-200">
            <h3 className="text-xl font-extrabold text-white">Confirm Test Submission</h3>
            
            <div className="space-y-3 bg-slate-800/80 p-4 rounded-xl border border-slate-700/60 text-xs">
              <div className="flex justify-between">
                <span>Total Questions:</span> <span className="font-bold text-white">{questions.length}</span>
              </div>
              <div className="flex justify-between">
                <span>Questions Answered:</span> <span className="font-bold text-emerald-400">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Unanswered:</span> <span className="font-bold text-amber-400">{questions.length - answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Tab Switches Logged:</span> <span className="font-bold text-red-400">{tabSwitches}</span>
              </div>
            </div>

            <p className="text-xs text-slate-400">
              Are you sure you want to finish and submit your MCQ responses? You cannot modify your answers after submission.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 border border-slate-700 hover:bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Return to Test
              </button>
              <button
                disabled={isSubmitting}
                onClick={handleSubmitTest}
                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-lg flex items-center gap-2"
              >
                {isSubmitting ? 'Submitting...' : 'Final Submit'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
