import React from 'react';

interface SkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`skeleton-shimmer rounded-lg bg-[#161616] ${className}`}
  />
);

export const LoadingIndicator: React.FC<{ label?: string; className?: string }> = ({
  label = 'Loading',
  className = '',
}) => (
  <div
    role="status"
    aria-live="polite"
    className={`inline-flex items-center gap-2.5 text-[12.5px] font-medium text-[#BDBDBD] ${className}`}
  >
    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
    <span>{label}</span>
  </div>
);

export const ProjectCardSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="flex flex-col justify-between rounded-2xl border border-white/[0.1] bg-[#0e0e0e] p-4"
  >
    <div>
      <Skeleton className="aspect-[16/10] w-full rounded-xl" />
      <Skeleton className="mt-4 h-5 w-2/5 rounded-md" />
      <Skeleton className="mt-2.5 h-3.5 w-full rounded-md" />
      <Skeleton className="mt-1.5 h-3.5 w-4/5 rounded-md" />
    </div>
    <div className="mt-5 flex items-center justify-between gap-3">
      <div className="flex gap-1.5">
        <Skeleton className="h-6 w-14 rounded-md" />
        <Skeleton className="h-6 w-16 rounded-md" />
        <Skeleton className="h-6 w-14 rounded-md" />
      </div>
      <Skeleton className="h-8 w-8 rounded-lg" />
    </div>
  </div>
);

export const ProjectDetailSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="space-y-5 rounded-2xl border border-white/[0.1] bg-[#0e0e0e] p-6"
  >
    <Skeleton className="h-7 w-1/3 rounded-md" />
    <Skeleton className="aspect-[16/9] w-full rounded-xl" />
    <div className="space-y-2.5">
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-11/12 rounded-md" />
      <Skeleton className="h-4 w-3/4 rounded-md" />
    </div>
  </div>
);

export const ProfileSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-white/[0.1] bg-[#0e0e0e] p-6 lg:grid-cols-12"
  >
    <Skeleton className="aspect-[4/5] w-full rounded-2xl lg:col-span-5" />
    <div className="space-y-4 lg:col-span-7">
      <Skeleton className="h-4 w-24 rounded-md" />
      <Skeleton className="h-10 w-2/3 rounded-md" />
      <Skeleton className="h-4 w-full rounded-md" />
      <Skeleton className="h-4 w-5/6 rounded-md" />
      <div className="grid grid-cols-2 gap-4 pt-2">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    </div>
  </div>
);

export const StatsSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="grid grid-cols-1 gap-4 sm:grid-cols-3"
  >
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="rounded-2xl border border-white/[0.1] bg-[#0e0e0e] p-5"
      >
        <Skeleton className="h-3.5 w-20 rounded-md" />
        <Skeleton className="mt-3 h-7 w-24 rounded-md" />
      </div>
    ))}
  </div>
);

export const ContactAsyncSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    className="rounded-[22px] border border-white/[0.1] bg-[#0e0e0e] p-6 sm:p-8"
  >
    <Skeleton className="h-6 w-40 rounded-md" />
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Skeleton className="h-11 rounded-xl" />
      <Skeleton className="h-11 rounded-xl" />
    </div>
    <Skeleton className="mt-4 h-11 rounded-xl" />
    <Skeleton className="mt-4 h-28 rounded-xl" />
    <Skeleton className="mt-4 h-12 rounded-xl" />
  </div>
);
