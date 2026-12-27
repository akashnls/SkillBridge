import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { LanguageProvider } from './context/LanguageContext.js';
import { RouterProvider, useRouter } from './context/RouterContext.js';

// Layouts
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { RecruiterLayout } from './pages/recruiter/RecruiterLayout.js';
import { AdminLayout } from './pages/admin/AdminLayout.js';

// Candidate & Public Pages
import { LandingPage } from './pages/LandingPage.js';
import { JobsExplorerPage } from './pages/JobsExplorerPage.js';
import { SkillAssessmentsPage } from './pages/SkillAssessmentsPage.js';
import { RoadmapPage } from './pages/RoadmapPage.js';
import { PortfolioPage } from './pages/PortfolioPage.js';
import { PublicBadgeVerifyPage } from './pages/PublicBadgeVerifyPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';

// Dedicated Candidate Workspace Views
import { CandidateLayout } from './pages/candidate/CandidateLayout.js';
import { CandidateDashboardView } from './pages/candidate/CandidateDashboardView.js';
import { CandidateProfileView } from './pages/candidate/CandidateProfileView.js';
import { CandidateSkillsView } from './pages/candidate/CandidateSkillsView.js';
import { CandidateAssessmentsView } from './pages/candidate/CandidateAssessmentsView.js';
import { CandidateCareerRoadmapView } from './pages/candidate/CandidateCareerRoadmapView.js';
import { CandidateJobsView } from './pages/candidate/CandidateJobsView.js';
import { CandidateJobDetailView } from './pages/candidate/CandidateJobDetailView.js';
import { CandidateApplicationsView } from './pages/candidate/CandidateApplicationsView.js';
import { CandidateSavedJobsView } from './pages/candidate/CandidateSavedJobsView.js';
import { CandidatePortfolioView } from './pages/candidate/CandidatePortfolioView.js';
import { CandidateResumeView } from './pages/candidate/CandidateResumeView.js';
import { CandidateInterviewPrepView } from './pages/candidate/CandidateInterviewPrepView.js';
import { CandidateMockInterviewView } from './pages/candidate/CandidateMockInterviewView.js';
import { CandidateInterviewsView } from './pages/candidate/CandidateInterviewsView.js';
import { CandidateNotificationsView } from './pages/candidate/CandidateNotificationsView.js';
import { CandidateSettingsView } from './pages/candidate/CandidateSettingsView.js';

// Recruiter Workspace Views
import { RecruiterDashboardView } from './pages/recruiter/RecruiterDashboardView.js';
import { CompanyProfileView } from './pages/recruiter/CompanyProfileView.js';
import { PostJobView } from './pages/recruiter/PostJobView.js';
import { MyJobsView } from './pages/recruiter/MyJobsView.js';
import { RecruiterApplicationsView } from './pages/recruiter/RecruiterApplicationsView.js';
import { CandidateProfileDetailView } from './pages/recruiter/CandidateProfileDetailView.js';
import { CandidateSearchView } from './pages/recruiter/CandidateSearchView.js';
import { ShortlistedCandidatesView } from './pages/recruiter/ShortlistedCandidatesView.js';
import { InterviewManagementView } from './pages/recruiter/InterviewManagementView.js';
import { RecruiterMessagingView } from './pages/recruiter/RecruiterMessagingView.js';
import { RecruiterNotificationsView } from './pages/recruiter/RecruiterNotificationsView.js';
import { RecruiterSettingsView } from './pages/recruiter/RecruiterSettingsView.js';

// Admin Portal Views
import { AdminLoginPage } from './pages/admin/AdminLoginPage.js';
import { AdminDashboardView } from './pages/admin/AdminDashboardView.js';
import { AdminUsersView } from './pages/admin/AdminUsersView.js';
import { AdminRecruitersView } from './pages/admin/AdminRecruitersView.js';
import { AdminCompaniesView } from './pages/admin/AdminCompaniesView.js';
import { AdminJobsModerationView } from './pages/admin/AdminJobsModerationView.js';
import { AdminApplicationsView } from './pages/admin/AdminApplicationsView.js';
import { AdminSkillsView } from './pages/admin/AdminSkillsView.js';
import { AdminAssessmentsView } from './pages/admin/AdminAssessmentsView.js';
import { AdminBadgesView } from './pages/admin/AdminBadgesView.js';
import { AdminReportsView } from './pages/admin/AdminReportsView.js';
import { AdminAnalyticsView } from './pages/admin/AdminAnalyticsView.js';
import { AdminActivityLogsView } from './pages/admin/AdminActivityLogsView.js';
import { AdminSettingsView } from './pages/admin/AdminSettingsView.js';

const MainRouterApp: React.FC = () => {
  const { user, loading } = useAuth();
  const { path, navigate, params } = useRouter();
  const [activeTab, setActiveTab] = useState<string>(() => {
    const p = typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
    if (p.startsWith('/jobs')) return 'jobs';
    if (p.startsWith('/assessments')) return 'assessments';
    if (p.startsWith('/roadmap')) return 'roadmap';
    if (p.startsWith('/portfolio')) return 'portfolio';
    if (p.startsWith('/candidate-dashboard') || p.startsWith('/candidate/dashboard')) return 'candidate-dashboard';
    if (p.startsWith('/verify')) return 'verify';
    if (p.startsWith('/login')) return 'login';
    if (p.startsWith('/register')) return 'register';
    return 'home';
  });

  // Synchronize path with activeTab for candidate pages
  useEffect(() => {
    if (path.startsWith('/admin') || path.startsWith('/recruiter')) {
      return;
    }
    if (path === '/' || path === '/home') setActiveTab('home');
    else if (path.startsWith('/jobs')) setActiveTab('jobs');
    else if (path.startsWith('/assessments')) setActiveTab('assessments');
    else if (path.startsWith('/roadmap')) setActiveTab('roadmap');
    else if (path.startsWith('/interview')) navigate('/candidate/mock-interview');
    else if (path.startsWith('/portfolio')) setActiveTab('portfolio');
    else if (path.startsWith('/candidate-dashboard') || path.startsWith('/candidate/dashboard')) setActiveTab('candidate-dashboard');
    else if (path.startsWith('/verify')) setActiveTab('verify');
    else if (path.startsWith('/login')) setActiveTab('login');
    else if (path.startsWith('/register')) setActiveTab('register');
  }, [path]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home') navigate('/');
    else if (tab === 'jobs') navigate('/jobs');
    else if (tab === 'assessments') navigate('/assessments');
    else if (tab === 'roadmap') navigate('/roadmap');
    else if (tab === 'interview') navigate('/candidate/mock-interview');
    else if (tab === 'portfolio') navigate('/portfolio');
    else if (tab === 'candidate-dashboard') navigate('/candidate/dashboard');
    else if (tab === 'login') navigate('/login');
    else if (tab === 'register') navigate('/register');
    else if (tab === 'employer') navigate('/recruiter/dashboard');
    else if (tab === 'admin') navigate('/admin/dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#110E20] flex flex-col items-center justify-center gap-3 text-[#D6D4F2] text-sm">
        <div className="h-9 w-9 rounded-full border-2 border-[#A7A5F0]/25 border-t-[#A7A5F0] animate-spin" />
        <span>Initializing SkillBridge session...</span>
      </div>
    );
  }

  // ==========================================
  // 1. ADMIN PORTAL ROUTING
  // ==========================================
  if (path === '/admin/login') {
    if (user && user.role === 'admin') {
      navigate('/admin/dashboard');
      return null;
    }
    return <AdminLoginPage />;
  }

  if (path.startsWith('/admin')) {
    if (!user) {
      navigate('/admin/login');
      return null;
    }
    if (user.role !== 'admin') {
      navigate('/recruiter/dashboard');
      return null;
    }

    const renderAdminContent = () => {
      if (path === '/admin/dashboard' || path === '/admin') return <AdminDashboardView />;
      if (path.startsWith('/admin/users')) return <AdminUsersView />;
      if (path.startsWith('/admin/recruiters')) return <AdminRecruitersView />;
      if (path.startsWith('/admin/companies')) return <AdminCompaniesView />;
      if (path.startsWith('/admin/jobs')) return <AdminJobsModerationView />;
      if (path.startsWith('/admin/applications')) return <AdminApplicationsView />;
      if (path.startsWith('/admin/skills')) return <AdminSkillsView />;
      if (path.startsWith('/admin/assessments')) return <AdminAssessmentsView />;
      if (path.startsWith('/admin/badges')) return <AdminBadgesView />;
      if (path.startsWith('/admin/reports')) return <AdminReportsView />;
      if (path.startsWith('/admin/analytics')) return <AdminAnalyticsView />;
      if (path.startsWith('/admin/activity-logs')) return <AdminActivityLogsView />;
      if (path.startsWith('/admin/settings')) return <AdminSettingsView />;
      return <AdminDashboardView />;
    };

    return <AdminLayout>{renderAdminContent()}</AdminLayout>;
  }

  // ==========================================
  // 2. RECRUITER WORKSPACE ROUTING
  // ==========================================
  if (path.startsWith('/recruiter')) {
    if (!user) {
      navigate('/login');
      return null;
    }
    if (user.role !== 'employer' && user.role !== 'admin') {
      navigate('/candidate-dashboard');
      return null;
    }

    const renderRecruiterContent = () => {
      if (path === '/recruiter/dashboard' || path === '/recruiter') return <RecruiterDashboardView />;
      if (path.startsWith('/recruiter/company')) return <CompanyProfileView />;
      if (path.startsWith('/recruiter/jobs/create') || path.startsWith('/recruiter/jobs/edit/')) return <PostJobView />;
      if (path.startsWith('/recruiter/jobs')) return <MyJobsView />;
      if (path.startsWith('/recruiter/applications')) return <RecruiterApplicationsView />;
      if (path.startsWith('/recruiter/candidates/')) return <CandidateProfileDetailView />;
      if (path.startsWith('/recruiter/candidates')) return <CandidateSearchView />;
      if (path.startsWith('/recruiter/shortlisted')) return <ShortlistedCandidatesView />;
      if (path.startsWith('/recruiter/interviews')) return <InterviewManagementView />;
      if (path.startsWith('/recruiter/messages')) return <RecruiterMessagingView />;
      if (path.startsWith('/recruiter/notifications')) return <RecruiterNotificationsView />;
      if (path.startsWith('/recruiter/settings')) return <RecruiterSettingsView />;
      return <RecruiterDashboardView />;
    };

    return <RecruiterLayout activePath={path}>{renderRecruiterContent()}</RecruiterLayout>;
  }

  // ==========================================
  // 3. CANDIDATE WORKSPACE ROUTING
  // ==========================================
  if (path.startsWith('/candidate') || path === '/candidate-dashboard') {
    if (!user) {
      navigate('/login');
      return null;
    }
    if (user.role === 'employer') {
      navigate('/recruiter/dashboard');
      return null;
    }

    const renderCandidateWorkspaceContent = () => {
      if (path === '/candidate/dashboard' || path === '/candidate' || path === '/candidate-dashboard') {
        return <CandidateDashboardView />;
      }
      if (path.startsWith('/candidate/profile')) return <CandidateProfileView />;
      if (path.startsWith('/candidate/skills')) return <CandidateSkillsView />;
      if (path.startsWith('/candidate/assessments')) return <CandidateAssessmentsView />;
      if (path.startsWith('/candidate/roadmap')) return <CandidateCareerRoadmapView />;
      if ((path.startsWith('/candidate/jobs/') || path.startsWith('/jobs/')) && params?.jobId) {
        return <CandidateJobDetailView jobId={params.jobId} />;
      }
      if (path.startsWith('/candidate/jobs')) return <CandidateJobsView />;
      if (path.startsWith('/candidate/applications')) return <CandidateApplicationsView />;
      if (path.startsWith('/candidate/saved-jobs')) return <CandidateSavedJobsView />;
      if (path.startsWith('/candidate/portfolio')) return <CandidatePortfolioView />;
      if (path.startsWith('/candidate/resumes')) return <CandidateResumeView />;
      if (path.startsWith('/candidate/interview-prep') || path.startsWith('/candidate/mock-interview')) {
        return <CandidateMockInterviewView />;
      }
      if (path.startsWith('/candidate/interviews')) return <CandidateInterviewsView />;
      if (path.startsWith('/candidate/notifications')) return <CandidateNotificationsView />;
      if (path.startsWith('/candidate/settings')) return <CandidateSettingsView />;
      return <CandidateDashboardView />;
    };

    return <CandidateLayout activePath={path}>{renderCandidateWorkspaceContent()}</CandidateLayout>;
  }

  // ==========================================
  // 4. CANDIDATE & PUBLIC SHELL (PRESERVED)
  // ==========================================
  const renderCandidateContent = () => {
    switch (activeTab) {
      case 'home':
        return <LandingPage onNavigateTab={handleTabChange} />;
      case 'jobs':
        if (params?.jobId) {
          return <CandidateJobDetailView jobId={params.jobId} />;
        }
        return <JobsExplorerPage onNavigateToRoadmap={() => handleTabChange('roadmap')} />;
      case 'assessments':
        return <SkillAssessmentsPage />;
      case 'roadmap':
        if (!user) {
          handleTabChange('login');
          return null;
        }
        return <RoadmapPage onNavigateTab={handleTabChange} />;
      case 'interview':
        if (!user) {
          handleTabChange('login');
          return null;
        }
        return <CandidateMockInterviewView />;
      case 'portfolio':
        if (!user) {
          handleTabChange('login');
          return null;
        }
        return <PortfolioPage />;
      case 'candidate-dashboard':
        if (!user) {
          handleTabChange('login');
          return null;
        }
        if (user.role === 'employer') {
          navigate('/recruiter/dashboard');
          return null;
        }
        return <CandidateDashboardView />;
      case 'verify':
        return (
          <PublicBadgeVerifyPage
            initialBadgeCode={params?.badgeCode || 'SKB-REACT-8921'}
            onNavigateHome={() => handleTabChange('home')}
          />
        );
      case 'login':
        return <LoginPage onNavigateTab={handleTabChange} />;
      case 'register':
        return <RegisterPage onNavigateTab={handleTabChange} />;
      default:
        return <LandingPage onNavigateTab={handleTabChange} />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#110E20] text-[#D6D4F2] flex flex-col justify-between selection:bg-[#A7A5F0] selection:text-[#110E20] font-sans antialiased overflow-x-hidden">
      {/* Subtle top ambient indigo radial beam */}
      <div className="pointer-events-none absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full bg-[#5A51A2]/20 blur-[110px]" />
      <div>
        <Navbar activeTab={activeTab} setActiveTab={handleTabChange} />
        <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
          {renderCandidateContent()}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <RouterProvider>
          <MainRouterApp />
        </RouterProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}


