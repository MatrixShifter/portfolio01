import React from 'react';
import { FolderOpen, Search, BarChart3, ArrowUpRight } from 'lucide-react';

export type EmptyStatePreset = 'projects' | 'search' | 'stats';

interface EmptyStateProps {
  preset?: EmptyStatePreset;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  className?: string;
}

const PRESETS: Record<
  EmptyStatePreset,
  { title: string; description: string; icon: React.ReactNode }
> = {
  projects: {
    title: 'No projects found.',
    description: 'Try selecting another category.',
    icon: <FolderOpen size={20} strokeWidth={1.6} />,
  },
  search: {
    title: 'No matching results.',
    description: 'Try another search.',
    icon: <Search size={20} strokeWidth={1.6} />,
  },
  stats: {
    title: 'Statistics are currently unavailable.',
    description: 'Visit my profile directly.',
    icon: <BarChart3 size={20} strokeWidth={1.6} />,
  },
};

export const EmptyState: React.FC<EmptyStateProps> = ({
  preset = 'projects',
  title,
  description,
  actionLabel,
  onAction,
  actionHref,
  className = '',
}) => {
  const defaults = PRESETS[preset];

  return (
    <div
      role="status"
      style={{
        background: 'rgba(16, 16, 16, 0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
      }}
      className={`flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/[0.14] p-7 sm:flex-row sm:items-center sm:p-8 ${className}`}
    >
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.15] bg-white/[0.05] text-white">
          {defaults.icon}
        </div>
        <div>
          <h3 className="text-[16px] font-semibold tracking-tight text-white">
            {title ?? defaults.title}
          </h3>
          <p className="mt-1 text-[13.5px] text-[#9A9A9A]">
            {description ?? defaults.description}
          </p>
        </div>
      </div>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-xl bg-white px-4 py-2.5 text-[12.5px] font-semibold text-black transition-colors hover:bg-[#E5E5E5]"
        >
          {actionLabel}
        </button>
      )}

      {actionLabel && actionHref && !onAction && (
        <a
          href={actionHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/20 bg-white/[0.05] px-4 py-2.5 text-[12.5px] font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.1]"
        >
          <span>{actionLabel}</span>
          <ArrowUpRight size={14} />
        </a>
      )}
    </div>
  );
};
