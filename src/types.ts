export type UserRole = 'candidate' | 'recruiter' | 'admin';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  headline?: string;
  phone?: string;
  skills: string[];
  experience_years?: number;
  location?: string;
  resume_url?: string;
  resume_name?: string;
  resume_summary?: string;
  company_name?: string;
  created_at?: string;
}

export interface Job {
  id: string;
  recruiter_id: string;
  recruiter_name: string;
  company_name: string;
  title: string;
  department: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  experience_level: 'Junior' | 'Mid' | 'Senior' | 'Lead';
  salary_range: string;
  description: string;
  requirements: string[];
  required_skills: string[];
  status: 'open' | 'closed' | 'draft';
  created_at: string;
  assessment_id?: string;
}

export interface Question {
  id: string;
  assessment_id: string;
  question_text: string;
  options: string[];
  correct_option: number; // 0 to 3
  difficulty: 'easy' | 'medium' | 'hard';
  skill_tag: string;
  explanation?: string;
  points: number;
}

export interface Assessment {
  id: string;
  job_id: string;
  job_title: string;
  title: string;
  description: string;
  duration_minutes: number;
  passing_score: number; // Percentage, e.g. 70
  total_questions: number;
  negative_marking: boolean;
  negative_points_per_wrong?: number;
  randomize_questions: boolean;
  skills_evaluated: string[];
  questions?: Question[];
  created_at: string;
}

export interface Submission {
  id: string;
  assessment_id: string;
  job_id: string;
  candidate_id: string;
  candidate_name: string;
  candidate_email: string;
  candidate_avatar?: string;
  score_percentage: number;
  passed: boolean;
  status: 'completed' | 'in_progress' | 'terminated';
  answers: Record<string, number>; // questionId -> chosen index
  skill_scores: Record<string, { correct: number; total: number; percentage: number }>;
  time_spent_seconds: number;
  tab_switch_count: number;
  pipeline_stage: 'applied' | 'test_taken' | 'shortlisted' | 'interview_scheduled' | 'rejected';
  created_at: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user_email: string;
  user_role: string;
  action: string;
  details: string;
}

export interface SkillTaxonomy {
  id: string;
  name: string;
  category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'AI & Data' | 'System Architecture';
  question_count: number;
}
