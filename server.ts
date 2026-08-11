import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { 
  INITIAL_USERS, 
  INITIAL_JOBS, 
  INITIAL_ASSESSMENTS, 
  INITIAL_QUESTIONS, 
  INITIAL_SUBMISSIONS, 
  INITIAL_SKILLS, 
  INITIAL_AUDIT_LOGS 
} from "./src/data/mockData.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database Stores (Initialized with mock data)
let usersStore = [...INITIAL_USERS];
let jobsStore = [...INITIAL_JOBS];
let assessmentsStore = [...INITIAL_ASSESSMENTS];
let questionsStore = [...INITIAL_QUESTIONS];
let submissionsStore = [...INITIAL_SUBMISSIONS];
let skillsStore = [...INITIAL_SKILLS];
let auditLogsStore = [...INITIAL_AUDIT_LOGS];

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API ROUTES

// Health
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "IQ200 HR Assessment API", version: "1.0.0" });
});

// Users & Profile
app.get("/api/users", (_req, res) => {
  res.json(usersStore);
});

app.post("/api/users", (req, res) => {
  const newUser = { id: `user-${Date.now()}`, created_at: new Date().toISOString(), skills: [], ...req.body };
  usersStore.push(newUser);
  res.status(201).json(newUser);
});

app.put("/api/users/:id", (req, res) => {
  const idx = usersStore.findIndex(u => u.id === req.params.id);
  if (idx !== -1) {
    usersStore[idx] = { ...usersStore[idx], ...req.body };
    return res.json(usersStore[idx]);
  }
  res.status(404).json({ error: "User not found" });
});

// Jobs
app.get("/api/jobs", (_req, res) => {
  res.json(jobsStore);
});

app.post("/api/jobs", (req, res) => {
  const newJob = {
    id: `job-${Date.now()}`,
    status: 'open',
    created_at: new Date().toISOString(),
    requirements: req.body.requirements || [],
    required_skills: req.body.required_skills || [],
    ...req.body
  };
  jobsStore.unshift(newJob);

  // Log action
  auditLogsStore.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    user_email: req.body.recruiter_name || 'recruiter@techcorp.com',
    user_role: 'recruiter',
    action: 'JOB_CREATED',
    details: `Created new job listing: ${newJob.title}`
  });

  res.status(201).json(newJob);
});

app.put("/api/jobs/:id", (req, res) => {
  const idx = jobsStore.findIndex(j => j.id === req.params.id);
  if (idx !== -1) {
    jobsStore[idx] = { ...jobsStore[idx], ...req.body };
    return res.json(jobsStore[idx]);
  }
  res.status(404).json({ error: "Job not found" });
});

app.delete("/api/jobs/:id", (req, res) => {
  jobsStore = jobsStore.filter(j => j.id !== req.params.id);
  res.json({ success: true });
});

// Assessments
app.get("/api/assessments", (_req, res) => {
  // Populate questions
  const enriched = assessmentsStore.map(ass => ({
    ...ass,
    questions: questionsStore.filter(q => q.assessment_id === ass.id)
  }));
  res.json(enriched);
});

app.get("/api/assessments/:id", (req, res) => {
  const ass = assessmentsStore.find(a => a.id === req.params.id);
  if (!ass) return res.status(404).json({ error: "Assessment not found" });

  const questions = questionsStore.filter(q => q.assessment_id === ass.id);
  res.json({ ...ass, questions });
});

app.post("/api/assessments", (req, res) => {
  const { questions, ...assData } = req.body;
  const assId = `ass-${Date.now()}`;
  
  const newAssessment = {
    id: assId,
    duration_minutes: 20,
    passing_score: 70,
    total_questions: questions ? questions.length : 0,
    negative_marking: false,
    randomize_questions: true,
    skills_evaluated: [],
    created_at: new Date().toISOString(),
    ...assData
  };

  assessmentsStore.unshift(newAssessment);

  // If questions are provided
  if (Array.isArray(questions) && questions.length > 0) {
    const savedQuestions = questions.map((q: any, i: number) => ({
      id: `q-${Date.now()}-${i}`,
      assessment_id: assId,
      question_text: q.question_text || "Sample question",
      options: q.options || ["Option A", "Option B", "Option C", "Option D"],
      correct_option: Number(q.correct_option) || 0,
      difficulty: q.difficulty || "medium",
      skill_tag: q.skill_tag || "General IT",
      explanation: q.explanation || "",
      points: Number(q.points) || 1
    }));
    questionsStore.push(...savedQuestions);
    newAssessment.total_questions = savedQuestions.length;
  }

  // Link job if provided
  if (newAssessment.job_id) {
    const jobIdx = jobsStore.findIndex(j => j.id === newAssessment.job_id);
    if (jobIdx !== -1) {
      jobsStore[jobIdx].assessment_id = assId;
    }
  }

  auditLogsStore.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    user_email: 'recruiter@techcorp.com',
    user_role: 'recruiter',
    action: 'ASSESSMENT_CREATED',
    details: `Created assessment: ${newAssessment.title} with ${newAssessment.total_questions} questions`
  });

  res.status(201).json({
    ...newAssessment,
    questions: questionsStore.filter(q => q.assessment_id === assId)
  });
});

app.put("/api/assessments/:id", (req, res) => {
  const { questions, ...assData } = req.body;
  const idx = assessmentsStore.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Assessment not found" });

  assessmentsStore[idx] = { ...assessmentsStore[idx], ...assData };

  if (Array.isArray(questions)) {
    // Replace questions for this assessment
    questionsStore = questionsStore.filter(q => q.assessment_id !== req.params.id);
    const newQs = questions.map((q, i) => ({
      id: q.id || `q-${Date.now()}-${i}`,
      assessment_id: req.params.id,
      question_text: q.question_text,
      options: q.options,
      correct_option: Number(q.correct_option),
      difficulty: q.difficulty || 'medium',
      skill_tag: q.skill_tag || 'IT Skill',
      explanation: q.explanation || '',
      points: Number(q.points) || 1
    }));
    questionsStore.push(...newQs);
    assessmentsStore[idx].total_questions = newQs.length;
  }

  res.json({
    ...assessmentsStore[idx],
    questions: questionsStore.filter(q => q.assessment_id === req.params.id)
  });
});

// Questions
app.get("/api/questions", (req, res) => {
  const { assessment_id } = req.query;
  if (assessment_id) {
    return res.json(questionsStore.filter(q => q.assessment_id === String(assessment_id)));
  }
  res.json(questionsStore);
});

// Submissions
app.get("/api/submissions", (req, res) => {
  const { candidate_id, job_id } = req.query;
  let result = [...submissionsStore];
  if (candidate_id) {
    result = result.filter(s => s.candidate_id === String(candidate_id));
  }
  if (job_id) {
    result = result.filter(s => s.job_id === String(job_id));
  }
  res.json(result);
});

app.post("/api/submissions", (req, res) => {
  const { assessment_id, candidate_id, candidate_name, candidate_email, answers, time_spent_seconds, tab_switch_count } = req.body;

  const assessment = assessmentsStore.find(a => a.id === assessment_id);
  const questions = questionsStore.filter(q => q.assessment_id === assessment_id);

  if (!assessment || questions.length === 0) {
    return res.status(400).json({ error: "Invalid assessment or no questions found" });
  }

  // Calculate scores
  let totalPoints = 0;
  let earnedPoints = 0;
  const skillScores: Record<string, { correct: number; total: number; percentage: number }> = {};

  questions.forEach(q => {
    const pts = q.points || 1;
    totalPoints += pts;

    const skill = q.skill_tag || "General";
    if (!skillScores[skill]) {
      skillScores[skill] = { correct: 0, total: 0, percentage: 0 };
    }
    skillScores[skill].total += 1;

    const chosenOpt = answers ? answers[q.id] : undefined;
    if (chosenOpt !== undefined && Number(chosenOpt) === q.correct_option) {
      earnedPoints += pts;
      skillScores[skill].correct += 1;
    } else if (chosenOpt !== undefined && assessment.negative_marking) {
      const penalty = assessment.negative_points_per_wrong || 0.25;
      earnedPoints = Math.max(0, earnedPoints - penalty);
    }
  });

  // Calculate percentage
  Object.keys(skillScores).forEach(skill => {
    const st = skillScores[skill];
    st.percentage = st.total > 0 ? Math.round((st.correct / st.total) * 100) : 0;
  });

  const percentage = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = percentage >= assessment.passing_score;

  const newSubmission = {
    id: `sub-${Date.now()}`,
    assessment_id,
    job_id: assessment.job_id,
    candidate_id: candidate_id || `cand-guest`,
    candidate_name: candidate_name || 'Candidate',
    candidate_email: candidate_email || 'candidate@example.com',
    score_percentage: percentage,
    passed,
    status: 'completed' as const,
    answers: answers || {},
    skill_scores: skillScores,
    time_spent_seconds: time_spent_seconds || 0,
    tab_switch_count: tab_switch_count || 0,
    pipeline_stage: passed ? 'test_taken' as const : 'rejected' as const,
    created_at: new Date().toISOString()
  };

  submissionsStore.unshift(newSubmission);

  auditLogsStore.unshift({
    id: `log-${Date.now()}`,
    timestamp: new Date().toISOString(),
    user_email: newSubmission.candidate_email,
    user_role: 'candidate',
    action: 'ASSESSMENT_SUBMITTED',
    details: `Submitted ${assessment.title}: Score ${percentage}% (${passed ? 'PASSED' : 'FAILED'})`
  });

  res.status(201).json(newSubmission);
});

app.put("/api/submissions/:id/pipeline", (req, res) => {
  const { pipeline_stage } = req.body;
  const idx = submissionsStore.findIndex(s => s.id === req.params.id);
  if (idx !== -1) {
    submissionsStore[idx].pipeline_stage = pipeline_stage;
    auditLogsStore.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user_email: 'recruiter@techcorp.com',
      user_role: 'recruiter',
      action: 'PIPELINE_UPDATED',
      details: `Moved candidate ${submissionsStore[idx].candidate_name} stage to: ${pipeline_stage}`
    });
    return res.json(submissionsStore[idx]);
  }
  res.status(404).json({ error: "Submission not found" });
});

// Skills
app.get("/api/skills", (_req, res) => {
  res.json(skillsStore);
});

app.post("/api/skills", (req, res) => {
  const { name, category } = req.body;
  if (!name) return res.status(400).json({ error: "Skill name required" });
  const newSkill = {
    id: `sk-${Date.now()}`,
    name,
    category: category || 'Frontend',
    question_count: 0
  };
  skillsStore.push(newSkill);
  res.status(201).json(newSkill);
});

// Audit Logs
app.get("/api/audit-logs", (_req, res) => {
  res.json(auditLogsStore);
});

// AI MCQ Generator Route using Gemini API
app.post("/api/ai/generate-mcq", async (req, res) => {
  try {
    const { jobTitle, skills, numQuestions = 5, difficulty = 'mix' } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      // Fallback realistic AI generator if API key is not yet set
      const generated = Array.from({ length: Number(numQuestions) || 5 }).map((_, i) => {
        const skill = Array.isArray(skills) && skills.length > 0 ? skills[i % skills.length] : 'IT Engineering';
        return {
          question_text: `[Sample MCQ ${i + 1}] Which best practice is recommended for ${skill} in production ${jobTitle || 'software development'}?`,
          options: [
            `Implement strict type checking and automated integration testing for ${skill}`,
            `Store plain-text credentials in client source code`,
            `Disable error logging in production environments`,
            `Bypass schema validation to speed up database queries`
          ],
          correct_option: 0,
          difficulty: difficulty === 'mix' ? (i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard') : difficulty,
          skill_tag: skill,
          explanation: `Automated testing and type safety guarantee software reliability for ${skill}.`,
          points: 1
        };
      });
      return res.json({ questions: generated, source: "mock-fallback" });
    }

    const prompt = `You are a world-class IT Technical Recruiter and Senior Software Architect creating high-quality, job-specific Multiple Choice Questions (MCQs) for an IT hiring assessment.

Job Title: ${jobTitle || 'Senior Software Engineer'}
Target Technical Skills: ${Array.isArray(skills) ? skills.join(', ') : skills || 'General IT'}
Number of Questions: ${numQuestions}
Difficulty Mode: ${difficulty}

Generate exactly ${numQuestions} professional, highly realistic, non-trivial MCQ questions. Each question MUST have 4 distinct options, exactly 1 correct answer (index 0 to 3), difficulty level ("easy", "medium", or "hard"), a skill tag matching one of the skills, a clear technical explanation of the correct choice, and 1 point value.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question_text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correct_option: { type: Type.INTEGER, description: "0 to 3 index" },
              difficulty: { type: Type.STRING, description: "easy, medium, or hard" },
              skill_tag: { type: Type.STRING },
              explanation: { type: Type.STRING },
              points: { type: Type.INTEGER }
            },
            required: ["question_text", "options", "correct_option", "difficulty", "skill_tag", "explanation", "points"]
          }
        }
      }
    });

    const questions = JSON.parse(response.text || "[]");

    auditLogsStore.unshift({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user_email: 'recruiter@techcorp.com',
      user_role: 'recruiter',
      action: 'AI_MCQ_GENERATED',
      details: `Generated ${questions.length} MCQs via Gemini AI for ${jobTitle}`
    });

    res.json({ questions, source: "gemini-api" });
  } catch (err: any) {
    console.error("AI MCQ Generation Error:", err);
    res.status(500).json({ error: "Failed to generate AI MCQs", message: err.message });
  }
});

// START SERVER / VITE MIDDLEWARE
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IQ200 Full-Stack HR Platform server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
