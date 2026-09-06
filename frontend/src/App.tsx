import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { LanguageProvider, useLanguage } from './context/LanguageContext.js';
import { Navbar } from './components/Navbar.js';
import { Footer } from './components/Footer.js';
import { LandingPage } from './pages/LandingPage.js';
import { JobsExplorerPage } from './pages/JobsExplorerPage.js';
import { SkillAssessmentsPage } from './pages/SkillAssessmentsPage.js';
import { RoadmapPage } from './pages/RoadmapPage.js';
import { MockInterviewPage } from './pages/MockInterviewPage.js';
import { PortfolioPage } from './pages/PortfolioPage.js';
import { CandidateDashboard } from './pages/CandidateDashboard.js';
import { EmployerDashboard } from './pages/EmployerDashboard.js';
import { AdminDashboard } from './pages/AdminDashboard.js';
import { PublicBadgeVerifyPage } from './pages/PublicBadgeVerifyPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { RegisterPage } from './pages/RegisterPage.js';

interface ProtectedRouteProps {
  allowed: boolean;
  redirectTo: string;
  onRedirect: (tab: string) => void;
  children: React.ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  allowed,
  redirectTo,
  onRedirect,
  children
}) => {
  useEffect(() => {
    if (!allowed) {
      onRedirect(redirectTo);
    }
  }, [allowed, redirectTo, onRedirect]);

  if (!allowed) {
    return null;
  }

  return children;
};

const MainApp: React.FC = () => {
  const { user, loading } = useAuth();
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<string>('home');
  const [verifyBadgeCode, setVerifyBadgeCode] = useState<string | null>(null);

  // Check URL pathname for /verify/:badgeCode
  useEffect(() => {
    const path = window.location.pathname;
    if (path.startsWith('/verify/')) {
      const code = path.replace('/verify/', '');
      if (code) {
        setVerifyBadgeCode(code);
        setActiveTab('verify');
      }
    }
  }, []);

  const renderContent = () => {
    if (loading) {
      return null;
    }

    switch (activeTab) {
      case 'home':
        return <LandingPage onNavigateTab={setActiveTab} />;
      case 'jobs':
        return <JobsExplorerPage onNavigateToRoadmap={() => setActiveTab('roadmap')} />;
      case 'assessments':
        return (
          <ProtectedRoute
            allowed={!user || user.role === 'job_seeker'}
            redirectTo="home"
            onRedirect={setActiveTab}
          >
            <SkillAssessmentsPage />
          </ProtectedRoute>
        );
      case 'roadmap':
        return (
          <ProtectedRoute
            allowed={!!user && user.role === 'job_seeker'}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <RoadmapPage onNavigateTab={setActiveTab} />
          </ProtectedRoute>
        );
      case 'interview':
        return (
          <ProtectedRoute
            allowed={!!user && user.role === 'job_seeker'}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <MockInterviewPage />
          </ProtectedRoute>
        );
      case 'portfolio':
        return (
          <ProtectedRoute
            allowed={!!user && user.role === 'job_seeker'}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <PortfolioPage />
          </ProtectedRoute>
        );
      case 'candidate-dashboard':
        return (
          <ProtectedRoute
            allowed={!!user && user.role === 'job_seeker'}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <CandidateDashboard onNavigateTab={setActiveTab} />
          </ProtectedRoute>
        );
      case 'employer':
        return (
          <ProtectedRoute
            allowed={!!user && (user.role === 'employer' || user.role === 'admin')}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <EmployerDashboard />
          </ProtectedRoute>
        );
      case 'admin':
        return (
          <ProtectedRoute
            allowed={!!user && user.role === 'admin'}
            redirectTo={!user ? 'login' : 'home'}
            onRedirect={setActiveTab}
          >
            <AdminDashboard />
          </ProtectedRoute>
        );
      case 'verify':
        return (
          <PublicBadgeVerifyPage
            initialBadgeCode={verifyBadgeCode || 'SKB-REACT-8921'}
            onNavigateHome={() => setActiveTab('home')}
          />
        );
      case 'login':
        return (
          <ProtectedRoute
            allowed={!user}
            redirectTo="home"
            onRedirect={setActiveTab}
          >
            <LoginPage onNavigateTab={setActiveTab} />
          </ProtectedRoute>
        );
      case 'register':
        return (
          <ProtectedRoute
            allowed={!user}
            redirectTo="home"
            onRedirect={setActiveTab}
          >
            <RegisterPage onNavigateTab={setActiveTab} />
          </ProtectedRoute>
        );
      default:
        return <LandingPage onNavigateTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col justify-between selection:bg-blue-100 selection:text-[#0B5CFF] font-sans antialiased">
      <div>
        <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
          {renderContent()}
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
        <MainApp />
      </LanguageProvider>
    </AuthProvider>
  );
}
