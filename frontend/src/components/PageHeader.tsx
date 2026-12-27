import React from 'react';

export interface PageHeaderProps {
  badge?: React.ReactNode;
  badgeSubtext?: React.ReactNode;
  badgeVariant?: 'primary' | 'amber' | 'neutral' | 'blue';
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  badge,
  badgeSubtext,
  badgeVariant = 'primary',
  icon,
  title,
  subtitle,
  actions,
  children,
  className = ''
}) => {
  const badgeClasses = {
    primary: 'bg-[#12111D]/60 text-[#E8E6FF] border-[#C9C7FF]/30',
    amber: 'bg-amber-400/15 text-amber-200 border-amber-300/35',
    neutral: 'bg-white/10 text-[#D6D4F2] border-white/20',
    blue: 'bg-[#A7A5F0]/20 text-[#E8E6FF] border-[#A7A5F0]/40'
  }[badgeVariant];

  return (
    <div className={`cc-hero-surface p-6 sm:p-8 ${className}`}>
      {/* Subtle halftone dot texture echoing reference lighting */}
      <div className="pointer-events-none absolute inset-y-0 right-0 w-72 cc-halftone opacity-35 [mask-image:linear-gradient(to_left,black,transparent)]" />
      <div className="pointer-events-none absolute -top-20 right-10 w-64 h-64 rounded-full bg-[#A7A5F0]/20 blur-3xl" />

      {/* Main Row */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          {(badge || badgeSubtext) && (
            <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
              {badge && (
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.08em] border shrink-0 backdrop-blur-sm ${badgeClasses}`}>
                  {badge}
                </span>
              )}
              {badgeSubtext && (
                <span className="text-[#D6D4F2]/85 text-xs">
                  {badgeSubtext}
                </span>
              )}
            </div>
          )}

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            {icon && <span className="text-[#C9C7FF] shrink-0">{icon}</span>}
            <span>{title}</span>
          </h1>

          {subtitle && (
            <p className="text-[#E3E1F8]/85 text-sm mt-1.5 max-w-xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            {actions}
          </div>
        )}
      </div>

      {children && (
        <div className="relative z-10">
          {children}
        </div>
      )}
    </div>
  );
};
