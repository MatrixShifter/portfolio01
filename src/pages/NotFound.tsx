import React from 'react';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import { DotGrid } from '../components/geometry/DotGrid';
import { ThreeWireframeCube } from '../components/geometry/ThreeWireframeCube';

interface NotFoundProps {
  onBackHome: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onBackHome }) => {
  const handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      onBackHome();
    }
  };

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black px-5 py-24">
      {/* Subtle Dot-Grid Background */}
      <div className="pointer-events-none absolute right-6 top-16 h-[240px] w-[280px] opacity-60">
        <DotGrid id="notfound-dots-tr" opacity={0.18} spacing={20} />
      </div>
      <div className="pointer-events-none absolute bottom-8 left-6 h-[200px] w-[240px] opacity-55">
        <DotGrid id="notfound-dots-bl" opacity={0.16} spacing={20} />
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[920px] grid-cols-1 items-center gap-12 md:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="md:col-span-7"
        >
          <p className="text-[72px] font-extrabold leading-none tracking-[-0.05em] text-white sm:text-[96px]">
            404
          </p>

          <h1 className="mt-4 text-[28px] font-bold tracking-tight text-white sm:text-[36px]">
            Looks like you&apos;re lost.
          </h1>

          <p className="mt-3 max-w-[420px] text-[15px] leading-[1.68] text-[#9A9A9A]">
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-[13px] font-semibold tracking-tight text-black transition-colors hover:bg-[#E5E5E5]"
            >
              <Home size={15} strokeWidth={2} />
              <span>Back to Home</span>
            </button>

            <button
              type="button"
              onClick={handleGoBack}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.03] px-5 py-3 text-[13px] font-medium tracking-tight text-white transition-colors hover:border-white/55 hover:bg-white/[0.08]"
            >
              <ArrowLeft size={15} strokeWidth={1.8} />
              <span>Go Back</span>
            </button>
          </div>
        </motion.div>

        {/* Minimal Geometric 3D Cube */}
        <div className="flex items-center justify-center md:col-span-5">
          <div className="relative flex h-[220px] w-[220px] items-center justify-center rounded-2xl border border-white/[0.1] bg-white/[0.02]">
            <ThreeWireframeCube className="h-[170px] w-[170px]" nested />
          </div>
        </div>
      </div>
    </section>
  );
};
