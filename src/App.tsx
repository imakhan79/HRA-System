import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Sidebar from './components/Sidebar';

// Candidate Pages
import JobBoard from './pages/candidate/JobBoard';
import CandidateProfile from './pages/candidate/CandidateProfile';
import AssessmentPlayer from './pages/candidate/AssessmentPlayer';
import AssessmentResult from './pages/candidate/AssessmentResult';
import MyHistory from './pages/candidate/MyHistory';

// Recruiter Pages
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CandidateRankings from './pages/recruiter/CandidateRankings';
import CreateAssessment from './pages/recruiter/CreateAssessment';
import ManageJobs from './pages/recruiter/ManageJobs';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';

// Types
import { Submission } from './types';

function MainApp() {
  const { user } = useAuth();
  
  // Tab state
  const [activeTab, setActiveTab] = useState<string>('jobs');
  
  // Assessment Player state
  const [activeAssessmentId, setActiveAssessmentId] = useState<string | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | undefined>(undefined);
  const [activeSubmission, setActiveSubmission] = useState<Submission | null>(null);

  // Switch role handler helper
  const handleRoleChanged = (newRole: string) => {
    if (newRole === 'candidate') {
      setActiveTab('jobs');
    } else if (newRole === 'recruiter') {
      setActiveTab('recruiter-dashboard');
    } else if (newRole === 'admin') {
      setActiveTab('admin-dashboard');
    }
  };

  // Start Assessment Handler
  const handleStartAssessment = (assessmentId: string, jobId?: string) => {
    setActiveAssessmentId(assessmentId);
    setActiveJobId(jobId);
    setActiveTab('test-player');
  };

  // Assessment Completed Handler
  const handleAssessmentComplete = (submission: Submission) => {
    setActiveSubmission(submission);
    setActiveAssessmentId(null);
    setActiveTab('test-result');
  };

  // View Submission Details from History
  const handleViewSubmission = (sub: Submission) => {
    setActiveSubmission(sub);
    setActiveTab('test-result');
  };

  // Render player full screen without sidebar/header for high focus proctoring
  if (activeTab === 'test-player' && activeAssessmentId) {
    return (
      <AssessmentPlayer
        assessmentId={activeAssessmentId}
        jobId={activeJobId}
        onComplete={handleAssessmentComplete}
        onCancel={() => setActiveTab('jobs')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      
      {/* Top Navigation Header */}
      <Header onRoleChanged={handleRoleChanged} />

      {/* Main Body with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Dynamic Main Content Canvas */}
        <main className="flex-1 overflow-y-auto">
          
          {/* Candidate Views */}
          {user?.role === 'candidate' && (
            <>
              {activeTab === 'jobs' && (
                <JobBoard onSelectAssessment={handleStartAssessment} />
              )}
              {activeTab === 'profile' && <CandidateProfile />}
              {activeTab === 'history' && (
                <MyHistory onViewSubmission={handleViewSubmission} />
              )}
              {activeTab === 'test-result' && activeSubmission && (
                <AssessmentResult
                  submission={activeSubmission}
                  onReturnToBoard={() => setActiveTab('jobs')}
                />
              )}
            </>
          )}

          {/* Recruiter Views */}
          {user?.role === 'recruiter' && (
            <>
              {activeTab === 'recruiter-dashboard' && (
                <RecruiterDashboard onNavigate={(tab) => setActiveTab(tab)} />
              )}
              {activeTab === 'candidate-rankings' && <CandidateRankings />}
              {activeTab === 'create-assessment' && <CreateAssessment />}
              {activeTab === 'manage-jobs' && <ManageJobs />}
            </>
          )}

          {/* Admin Views */}
          {user?.role === 'admin' && (
            <>
              {activeTab === 'admin-dashboard' && <AdminDashboard />}
            </>
          )}

        </main>

      </div>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
