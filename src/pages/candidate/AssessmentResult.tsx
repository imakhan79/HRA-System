import React, { useState, useEffect } from 'react';
import { Submission, Assessment, Question } from '../../types';
import { Award, CheckCircle2, XCircle, Clock, BookOpen, ChevronRight, FileText, Download, RotateCcw } from 'lucide-react';

interface AssessmentResultProps {
  submission: Submission;
  onReturnToBoard: () => void;
}

export default function AssessmentResult({ submission, onReturnToBoard }: AssessmentResultProps) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showCertificate, setShowCertificate] = useState(false);

  useEffect(() => {
    fetchAssessmentData();
  }, [submission.assessment_id]);

  async function fetchAssessmentData() {
    try {
      const res = await fetch(`/api/assessments/${submission.assessment_id}`);
      if (res.ok) {
        const data: Assessment = await res.json();
        setAssessment(data);
        setQuestions(data.questions || []);
      }
    } catch (err) {
      console.error("Error loading assessment data:", err);
    }
  }

  const passed = submission.passed;
  const score = submission.score_percentage;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      
      {/* Top Banner Card */}
      <div className={`rounded-3xl p-8 border shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 ${
        passed
          ? 'bg-gradient-to-br from-emerald-900 via-slate-900 to-slate-900 border-emerald-500/40 text-white'
          : 'bg-gradient-to-br from-red-950 via-slate-900 to-slate-900 border-red-500/40 text-white'
      }`}>
        <div className="space-y-3 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${
            passed ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-red-500/20 text-red-300 border-red-500/30'
          }">
            {passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
            {passed ? 'Assessment Passed' : 'Assessment Threshold Not Met'}
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
            {passed ? 'Congratulations! Excellent Performance' : 'Keep Practicing & Re-try Later'}
          </h1>
          <p className="text-slate-300 text-sm max-w-xl">
            {passed
              ? 'Your score meets or exceeds the recruiter passing score. Your submission has been sent to technical hiring team.'
              : 'You did not reach the passing threshold for this role. Review the skill analysis below to focus your preparation.'}
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
            <button
              onClick={onReturnToBoard}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
            >
              Explore More Roles <ChevronRight size={16} />
            </button>
            {passed && (
              <button
                onClick={() => setShowCertificate(true)}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
              >
                <Award size={16} /> View Score Report & Badge
              </button>
            )}
          </div>
        </div>

        {/* Big Score Gauge */}
        <div className="bg-slate-900/80 border border-slate-800 p-6 rounded-2xl text-center shrink-0 w-48 shadow-2xl">
          <div className={`text-5xl font-black mb-1 ${passed ? 'text-emerald-400' : 'text-red-400'}`}>
            {score}%
          </div>
          <p className="text-xs text-slate-400 font-medium">Overall Score</p>
          <div className="mt-3 pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
            <p>Time: {Math.floor(submission.time_spent_seconds / 60)}m {submission.time_spent_seconds % 60}s</p>
            <p>Tab Switches: {submission.tab_switch_count}</p>
          </div>
        </div>
      </div>

      {/* Skill-Wise Analysis Card */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <Award className="text-blue-600" size={20} /> Skill-Wise Technical Performance Breakdown
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(submission.skill_scores || {}).map(([skill, stat]) => (
            <div key={skill} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-800">
                <span>{skill}</span>
                <span className={stat.percentage >= 70 ? 'text-emerald-600' : 'text-amber-600'}>
                  {stat.correct} / {stat.total} Correct ({stat.percentage}%)
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${
                    stat.percentage >= 70 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  style={{ width: `${stat.percentage}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Question Review */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200/90 shadow-sm space-y-6">
        <h3 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
          <BookOpen className="text-emerald-600" size={20} /> Detailed Answers & Technical Explanations
        </h3>

        <div className="space-y-6">
          {questions.map((q, qIdx) => {
            const chosenOption = submission.answers ? submission.answers[q.id] : undefined;
            const isCorrect = chosenOption !== undefined && Number(chosenOption) === q.correct_option;

            return (
              <div
                key={q.id}
                className={`p-6 rounded-2xl border space-y-4 ${
                  isCorrect
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-red-50/40 border-red-200'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-500 text-xs">Question {qIdx + 1}</span>
                    <span className="text-xs px-2 py-0.5 bg-white border rounded font-medium text-slate-600">
                      {q.skill_tag}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                    isCorrect ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-red-100 text-red-800 border border-red-300'
                  }`}>
                    {isCorrect ? 'Correct (+1 pt)' : 'Incorrect (0 pt)'}
                  </span>
                </div>

                <h4 className="text-base font-bold text-slate-900">{q.question_text}</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {q.options.map((optText, oIdx) => {
                    const isUserChoice = chosenOption !== undefined && Number(chosenOption) === oIdx;
                    const isRightOption = oIdx === q.correct_option;

                    let optionStyle = 'bg-white border-slate-200 text-slate-700';
                    if (isRightOption) {
                      optionStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold ring-1 ring-emerald-400';
                    } else if (isUserChoice && !isRightOption) {
                      optionStyle = 'bg-red-100 border-red-400 text-red-900 font-semibold';
                    }

                    return (
                      <div key={oIdx} className={`p-3 rounded-xl border text-xs flex items-center justify-between ${optionStyle}`}>
                        <span>{String.fromCharCode(65 + oIdx)}. {optText}</span>
                        {isRightOption && <span className="text-[10px] font-extrabold uppercase bg-emerald-200 text-emerald-800 px-1.5 py-0.5 rounded">Correct Choice</span>}
                        {isUserChoice && !isRightOption && <span className="text-[10px] font-extrabold uppercase bg-red-200 text-red-800 px-1.5 py-0.5 rounded">Your Answer</span>}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <div className="p-3 bg-white/80 border border-slate-200/80 rounded-xl text-xs text-slate-600 space-y-1">
                    <span className="font-bold text-slate-800">Explanation:</span>
                    <p>{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Verified Score Report Modal */}
      {showCertificate && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl border border-slate-200 text-center space-y-6 relative">
            <button
              onClick={() => setShowCertificate(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <Award size={36} />
            </div>

            <div>
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">Official Verification</span>
              <h2 className="text-2xl font-black text-slate-900 mt-1">IQ200 Skill Score Report</h2>
              <p className="text-xs text-slate-500 mt-1">Candidate: {submission.candidate_name}</p>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3 text-xs text-slate-700">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span>Assessment Title:</span> <span className="font-bold">{assessment?.title}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span>Verification ID:</span> <span className="font-mono text-blue-600 font-bold">{submission.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span>Score Percentage:</span> <span className="font-bold text-emerald-600 text-sm">{submission.score_percentage}%</span>
              </div>
              <div className="flex justify-between">
                <span>Evaluated Date:</span> <span>{new Date(submission.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                alert("Score report certificate downloaded as PDF!");
                setShowCertificate(false);
              }}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
            >
              <Download size={16} /> Download Verification Report
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
