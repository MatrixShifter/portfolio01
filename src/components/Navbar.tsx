import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_ITEMS, scrollToSection } from '../data/navigation';
import { SocialLinks } from './SocialLinks';
import { useCmsData } from '../contexts/CmsDataContext';

interface NavbarProps {
  activeSection: string;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection }) => {
  const { siteSettings } = useCmsData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const logoText = siteSettings?.logo_text || 'V.';
  const brandName = siteSettings?.brand_name || 'Vinoth V';

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    scrollToSection(sectionId);
  };

  return (
    <>
      <div
        className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center transition-all duration-300 ${
          isScrolled ? 'top-3' : 'top-4 sm:top-6'
        }`}
      >
        <header
          style={{
            background: 'rgba(20, 20, 20, 0.55)',
            backdropFilter: 'blur(24px) saturate(140%)',
            WebkitBackdropFilter: 'blur(24px) saturate(140%)',
            border: '1px solid rgba(255, 255, 255, 0.18)',
            boxShadow:
              '0 12px 40px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
          }}
          className={`pointer-events-auto flex w-[92%] max-w-[1220px] items-center justify-between rounded-[20px] px-4 transition-all duration-300 sm:w-[90%] sm:rounded-[22px] sm:px-7 ${
            isScrolled ? 'h-[64px]' : 'h-[68px] sm:h-[78px]'
          }`}
        >
          {/* LEFT: V. monogram + Vinoth V */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            className="group flex items-center gap-3 focus:outline-none"
          >
            <span className="text-[21px] font-extrabold tracking-tighter text-white transition-transform duration-200 group-hover:scale-105">
              {logoText}
            </span>
            <span className="text-[14px] font-medium tracking-tight text-[#E5E5E5] transition-colors duration-200 group-hover:text-white">
              {brandName}
            </span>
          </a>

          {/* CENTER: Navigation Links with Glass Pill */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-1.5 lg:gap-2.5"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-medium tracking-tight transition-all duration-200 ${
                    isActive
                      ? 'text-white'
                      : 'text-[#A3A3A3] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 -z-10 rounded-full border border-white/[0.16] bg-white/[0.11]"
                    />
                  )}
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* RIGHT: Socials + Let's Connect */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4">
            <SocialLinks />
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact')}
              className="group inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-[12.5px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
            >
              <span>Let&apos;s Connect</span>
              <ArrowUpRight
                size={14}
                strokeWidth={2.2}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </a>
          </div>

          {/* MOBILE MENU TOGGLE */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.18] bg-white/[0.05] text-white transition-colors duration-200 hover:bg-white/[0.12] md:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </header>
      </div>

      {/* MOBILE GLASS DROPDOWN */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            style={{
              background: 'rgba(18, 18, 18, 0.82)',
              backdropFilter: 'blur(24px) saturate(140%)',
              WebkitBackdropFilter: 'blur(24px) saturate(140%)',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
            }}
            className={`fixed left-1/2 z-40 w-[92%] -translate-x-1/2 rounded-[20px] p-5 md:hidden ${
              isScrolled ? 'top-[86px]' : 'top-[94px]'
            }`}
          >
            <nav className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-[14.5px] font-medium transition-colors duration-200 ${
                      isActive
                        ? 'border border-white/[0.16] bg-white/[0.11] text-white'
                        : 'text-[#A3A3A3] hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </a>
                );
              })}
            </nav>

            <div className="mt-4 flex items-center justify-between border-t border-white/[0.12] pt-4">
              <SocialLinks />
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, 'contact')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-[13px] font-semibold text-black"
              >
                <span>Let&apos;s Connect</span>
                <ArrowUpRight size={14} strokeWidth={2.2} />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
