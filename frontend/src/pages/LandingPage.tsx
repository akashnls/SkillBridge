import React from 'react';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  FolderGit2,
  Mic,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { SkillBridgeLogo } from '../components/SkillBridgeLogo.js';

interface LandingPageProps { onNavigateTab: (tab: string) => void; }
const steps = [['Build your profile', 'Show employers the skills and projects behind your potential.'], ['Verify your skills', 'Turn assessments into credentials you can share with confidence.'], ['Discover matched jobs', 'Explore opportunities with a clear view of your skill fit.'], ['Prepare with AI', 'Practice interviews and use focused feedback to improve.'], ['Apply and get hired', 'Track every application in one focused workspace.']];
const features: Array<[React.ElementType, string, string]> = [[Award, 'Verified skills', 'Earn credentials that show what you know.'], [Compass, 'Career roadmap', 'See the next practical step forward.'], [BriefcaseBusiness, 'Job matching', 'Find roles that fit your strengths.'], [Mic, 'AI mock interview', 'Practise before the real conversation.']];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigateTab }) => {
  const { user } = useAuth();
  const recruiterAction = () => onNavigateTab(user?.role === 'employer' ? 'employer' : 'login');

  return (
    <div className="sb-landing space-y-20 py-2 sm:py-6">
      {/* 1. HERO SECTION — Indigo-Periwinkle Gradient Surface + SkillBridge Ecosystem Visual */}
      <section className="cc-hero-surface p-7 sm:p-12 lg:p-16">
        {/* Ambient lighting & subtle halftone pattern */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 cc-halftone opacity-35 [mask-image:radial-gradient(ellipse_at_right,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#26215E]/70 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-12 w-80 h-80 rounded-full bg-[#A7A5F0]/22 blur-3xl" />

        <div className="relative z-10 grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr]">
          {/* Left Column: Copy & CTAs */}
          <div className="text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#C9C7FF]/28 bg-[#12111D]/45 text-[11px] font-bold uppercase tracking-[0.14em] text-[#EAE8FF] backdrop-blur-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#C9C7FF]" />
              <span>Skill-first hiring, made human</span>
            </div>

            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.03em] text-white leading-[1.06]">
              Find work that fits your{' '}
              <span className="text-[#E2E0FF]">strengths.</span>
            </h1>

            <p className="mt-4 text-xs sm:text-sm font-extrabold uppercase tracking-[0.18em] text-[#EAE8FF]">
              Skills &bull; Assessments &bull; Portfolios &bull; Career Roadmaps
            </p>

            <p className="mt-4 max-w-lg text-sm sm:text-base leading-relaxed text-[#E3E1F8]/90">
              Build verified skills, discover more meaningful opportunities, and prepare with clarity for every next step.
            </p>

            {/* Dual CTAs matching Obsidian Pill + Subtle Action pattern */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                onClick={() => onNavigateTab('jobs')}
                className="sb-btn-primary px-7 py-3.5 text-sm font-bold"
              >
                <BriefcaseBusiness className="h-4 w-4" />
                <span>Explore jobs</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => onNavigateTab(user ? 'candidate-dashboard' : 'register')}
                className="group inline-flex items-center gap-3 px-2 py-2 text-sm font-semibold text-white hover:text-[#E2E0FF] transition cursor-pointer"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/45 bg-white/10 group-hover:bg-white/20 group-hover:border-white/75 transition">
                  <Sparkles className="h-4 w-4 text-white" />
                </span>
                <span>Build your profile</span>
              </button>
            </div>
          </div>

          {/* Right Column: Decorative SkillBridge Platform Workflow Visual (No fake data) */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none" aria-hidden="true">
            <div className="relative rounded-3xl border border-[#C9C7FF]/22 bg-[#141129]/62 p-6 sm:p-7 backdrop-blur-xl shadow-[0_24px_56px_rgba(8,6,22,0.5)]">
              {/* Top hub header */}
              <div className="flex items-center justify-between border-b border-[#C9C7FF]/14 pb-4">
                <div className="flex items-center gap-3">
                  <SkillBridgeLogo size="sm" />
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-white">SkillBridge Platform</p>
                    <p className="text-[11px] text-[#C9C7FF]/85">From learning to getting hired</p>
                  </div>
                </div>
                <span className="h-2.5 w-2.5 rounded-full bg-[#A7A5F0] shadow-[0_0_12px_rgba(167,165,240,0.9)]" />
              </div>

              {/* Connected SkillBridge Pillars (real README capabilities) */}
              <div className="mt-5 grid grid-cols-2 gap-3.5">
                <div className="cc-float rounded-2xl border border-[#C9C7FF]/20 bg-gradient-to-br from-[#3E3786]/80 to-[#241F48]/90 p-4 shadow-lg">
                  <div className="w-9 h-9 rounded-xl bg-[#A7A5F0]/22 border border-[#C9C7FF]/30 flex items-center justify-center text-white mb-3">
                    <Award className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-white">Verified Badges</p>
                  <p className="text-[11px] text-[#D6D4F2]/80 mt-0.5">Skill assessments &amp; proof</p>
                </div>

                <div className="cc-float-slow rounded-2xl border border-[#C9C7FF]/20 bg-gradient-to-br from-[#5A51A2]/72 to-[#2E2864]/90 p-4 shadow-lg">
                  <div className="w-9 h-9 rounded-xl bg-[#A7A5F0]/22 border border-[#C9C7FF]/30 flex items-center justify-center text-white mb-3">
                    <Compass className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-white">Career Roadmap</p>
                  <p className="text-[11px] text-[#D6D4F2]/80 mt-0.5">Guided skill-gap path</p>
                </div>

                <div className="cc-float-slow rounded-2xl border border-[#C9C7FF]/20 bg-gradient-to-br from-[#2B255E]/90 to-[#1C173B]/95 p-4 shadow-lg">
                  <div className="w-9 h-9 rounded-xl bg-[#A7A5F0]/22 border border-[#C9C7FF]/30 flex items-center justify-center text-white mb-3">
                    <FolderGit2 className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-white">Project Portfolio</p>
                  <p className="text-[11px] text-[#D6D4F2]/80 mt-0.5">Show what you can build</p>
                </div>

                <div className="cc-float rounded-2xl border border-[#C9C7FF]/20 bg-gradient-to-br from-[#483F96]/82 to-[#241F48]/95 p-4 shadow-lg">
                  <div className="w-9 h-9 rounded-xl bg-[#A7A5F0]/22 border border-[#C9C7FF]/30 flex items-center justify-center text-white mb-3">
                    <Mic className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-white">AI Mock Interview</p>
                  <p className="text-[11px] text-[#D6D4F2]/80 mt-0.5">Role-based practice</p>
                </div>
              </div>

              {/* Bottom connected bridge strip */}
              <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-[#C9C7FF]/16 bg-[#110E20]/75 px-4 py-3 text-[11px] font-semibold text-[#D6D4F2]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#A7A5F0]" />
                  Skill-Fit Matching
                </span>
                <span className="h-px flex-1 bg-gradient-to-r from-[#A7A5F0]/60 via-[#C9C7FF]/40 to-transparent" />
                <span className="inline-flex items-center gap-1.5 text-white">
                  <BriefcaseBusiness className="w-3.5 h-3.5 text-[#C9C7FF]" />
                  ATS Hiring
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Interactive Search Bar Widget */}
        <div className="sb-hero-search relative z-10 max-w-2xl">
          <Search className="h-5 w-5 text-[#C9C7FF] shrink-0" />
          <span className="text-sm text-[#D6D4F2]/90">What skill or role are you looking for?</span>
          <button onClick={() => onNavigateTab('jobs')} className="text-sm">
            <span>Find opportunities</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 2. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="scroll-mt-24">
        <div className="sb-section-heading">
          <p className="sb-eyebrow">A simple, focused path</p>
          <h2>Turn your abilities into opportunity.</h2>
          <p>Everything you need to grow, prove your work, and make the next move with confidence.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {steps.map(([title, description], index) => (
            <article key={title} className="sb-card p-6 flex flex-col justify-between">
              <div>
                <span className="sb-number text-sm">{index + 1}</span>
                <h3 className="text-base font-bold text-white mt-4">{title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#A9A6CE]">{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. CANDIDATE & FEATURES SECTION */}
      <section className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <p className="sb-eyebrow">Made for candidates</p>
          <h2 className="sb-display-heading">Make your skills visible.</h2>
          <p className="sb-body-copy">
            Build a profile that goes beyond keywords. Use assessments, a portfolio, a career roadmap, and interview practice to show what you can do.
          </p>
          <button
            onClick={() => onNavigateTab(user ? 'candidate-dashboard' : 'register')}
            className="sb-btn-primary mt-8 px-6 py-3 text-sm font-bold"
          >
            <span>Start your profile</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map(([Icon, label, description]) => (
            <article key={label} className="sb-card sb-feature-card">
              <span className="sb-feature-icon">
                <Icon className="h-5 w-5 text-[#C9C7FF]" />
              </span>
              <h3 className="text-base font-bold text-white">{label}</h3>
              <p className="text-xs leading-relaxed text-[#A9A6CE]">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* 4. RECRUITERS SECTION */}
      <section id="recruiters" className="sb-recruiter-panel">
        <div className="sb-recruiter-workspace">
          <div className="flex items-center gap-3">
            <span className="sb-feature-icon">
              <UserRound className="h-5 w-5 text-[#C9C7FF]" />
            </span>
            <div>
              <p className="font-bold text-white text-base">Recruiter workspace</p>
              <p className="text-xs text-[#D6D4F2]/80">A calm, clear hiring pipeline</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-white">
            <span className="flex items-center justify-between">Post jobs <ArrowRight className="h-3 w-3 text-[#C9C7FF]" /></span>
            <span className="flex items-center justify-between">Find candidates <ArrowRight className="h-3 w-3 text-[#C9C7FF]" /></span>
            <span className="flex items-center justify-between">Shortlist talent <ArrowRight className="h-3 w-3 text-[#C9C7FF]" /></span>
            <span className="flex items-center justify-between">Schedule interviews <ArrowRight className="h-3 w-3 text-[#C9C7FF]" /></span>
          </div>
        </div>
        <div>
          <p className="sb-eyebrow">For recruiters</p>
          <h2 className="sb-display-heading">Hire for demonstrated capability.</h2>
          <p className="sb-body-copy">
            Create roles, discover candidates, review applications, and manage interviews from one connected workspace.
          </p>
          <button onClick={recruiterAction} className="sb-btn-primary mt-8 px-6 py-3 text-sm font-bold">
            <span>Explore recruiter tools</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* 5. AI MOCK INTERVIEW CALLOUT */}
      <section className="sb-callout">
        <div className="max-w-xl">
          <p className="sb-eyebrow">AI mock interview</p>
          <h2 className="sb-display-heading">Practice with purposeful feedback.</h2>
          <p className="sb-body-copy">
            Choose a role and difficulty, respond to interview questions, then use practical feedback to make the next round better.
          </p>
        </div>
        <button
          onClick={() => onNavigateTab(user ? 'interview' : 'login')}
          className="sb-btn-primary shrink-0 px-7 py-3.5 text-sm font-bold"
        >
          <Mic className="h-4 w-4 text-[#C9C7FF]" />
          <span>Try interview practice</span>
        </button>
      </section>

      {/* 6. BOTTOM CTA */}
      <section className="py-10 text-center flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#5A51A2]/45 to-[#26215E]/70 border border-[#C9C7FF]/30 flex items-center justify-center shadow-[0_14px_30px_rgba(8,6,24,0.45)]">
          <ShieldCheck className="h-7 w-7 text-white" />
        </div>
        <h2 className="mt-6 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Ready to bridge the gap?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-base text-[#A9A6CE]">
          Start building a skill-first path to your next opportunity.
        </p>
        <button
          onClick={() => onNavigateTab(user ? 'candidate-dashboard' : 'register')}
          className="sb-btn-primary mt-8 px-7 py-3.5 text-sm font-bold"
        >
          <CheckCircle2 className="h-4 w-4 text-[#C9C7FF]" />
          <span>Get started</span>
        </button>
      </section>
    </div>
  );
};
