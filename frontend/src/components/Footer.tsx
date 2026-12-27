import React from 'react';
import { SkillBridgeLogo } from './SkillBridgeLogo.js';

const FooterColumn: React.FC<{ title: string; links: string[] }> = ({ title, links }) => (
  <div>
    <h2 className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#C9C7FF]">{title}</h2>
    <ul className="mt-4 space-y-2.5 text-sm">
      {links.map(link => (
        <li key={link}>
          <a href="#" className="text-[#A9A6CE] hover:text-white transition-colors duration-150">
            {link}
          </a>
        </li>
      ))}
    </ul>
  </div>
);

export const Footer: React.FC = () => (
  <footer className="mt-20 border-t border-[#C9C7FF]/12 bg-[#0D0B1A] px-4 py-12 text-[#A9A6CE] sm:px-6">
    <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <div className="flex items-center gap-2.5">
          <SkillBridgeLogo size="sm" />
          <span className="text-base font-extrabold text-white tracking-wide uppercase">
            Skill<span className="font-medium text-[#D6D4F2]">Bridge</span>
          </span>
        </div>
        <p className="mt-3.5 text-sm leading-6 text-[#A9A6CE]">
          A skill-first platform for candidates to grow and employers to hire with confidence.
        </p>
      </div>
      <FooterColumn title="Platform" links={['Jobs', 'Assessments', 'AI Mock Interview', 'Career Roadmap']} />
      <FooterColumn title="For recruiters" links={['Recruiter Platform', 'Post a Job']} />
      <FooterColumn title="Company" links={['About', 'Contact']} />
    </div>
    <div className="mx-auto mt-10 max-w-7xl border-t border-[#C9C7FF]/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8885B3]">
      <p>© 2026 SkillBridge. Skill-first hiring for meaningful work.</p>
      <div className="flex items-center gap-6">
        <span className="inline-flex items-center gap-1.5 text-emerald-300/90">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          All Systems Operational
        </span>
      </div>
    </div>
  </footer>
);
