import React from 'react';
import { AlertTriangle, RotateCcw, Home, ServerOff } from 'lucide-react';
import { DotGrid } from '../geometry/DotGrid';

interface ErrorStateProps {
  variant?: '500' | '503';
  onRetry?: () => void;
  onBackHome?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  variant = '500',
  onRetry,
  onBackHome,
}) => {
  const is503 = variant === '503';
  const heading = is503 ? "We'll be back shortly." : 'Something went wrong.';
  const description = is503
    ? 'The service is temporarily unavailable. Please try again in a moment.'
    : 'An unexpected error occurred. Please try again.';

  const handleHome = () => {
    if (onBackHome) {
      onBackHome();
    } else {
      window.location.href = '/';
    }
  };

  return (
    <section
      role="alert"
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-20 text-center"
    >
      <div className="pointer-events-none absolute right-6 top-16 h-[220px] w-[260px] opacity-55">
        <DotGrid id="err-dots-tr" opacity={0.16} spacing={20} />
      </div>
      <div className="pointer-events-none absolute bottom-8 left-6 h-[180px] w-[220px] opacity-50">
        <DotGrid id="err-dots-bl" opacity={0.15} spacing={20} />
      </div>

      <div
        style={{
          background: 'rgba(16, 16, 16, 0.78)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
        className="relative z-10 w-full max-w-[480px] rounded-[22px] border border-white/[0.16] p-8 sm:p-10"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.16] bg-white/[0.06] text-white">
          {is503 ? (
            <ServerOff size={22} strokeWidth={1.7} />
          ) : (
            <AlertTriangle size={22} strokeWidth={1.7} />
          )}
        </div>

        <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-[#777777]">
          ERROR {variant}
        </p>

        <h1 className="mt-2 text-[28px] font-bold tracking-tight text-white sm:text-[32px]">
          {heading}
        </h1>

        <p className="mt-3 text-[14.5px] leading-[1.65] text-[#A3A3A3]">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-[13px] font-semibold text-black transition-colors hover:bg-[#E5E5E5]"
            >
              <RotateCcw size={14} strokeWidth={2} />
              <span>{is503 ? 'Retry' : 'Try Again'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleHome}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.04] px-5 py-2.5 text-[13px] font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.08]"
          >
            <Home size={14} strokeWidth={1.8} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </section>
  );
};
