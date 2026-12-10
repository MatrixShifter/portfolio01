import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/navigation';
import { SocialLinks } from './SocialLinks';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-[70px] border-b border-white/[0.08] bg-black/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1220px] items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* LEFT: V. monogram + Vinoth V */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-3 focus:outline-none"
        >
          <span className="text-[22px] font-extrabold tracking-tighter text-white transition-transform duration-200 group-hover:scale-105">
            V.
          </span>
          <span className="text-[14px] font-medium tracking-tight text-[#E5E5E5] transition-colors group-hover:text-white">
            Vinoth V
          </span>
        </Link>

        {/* CENTER: Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 lg:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`relative py-1.5 text-[13px] font-medium tracking-tight transition-colors duration-200 ${
                  isActive ? 'text-white' : 'text-[#888888] hover:text-[#E5E5E5]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white"
                  />
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* RIGHT: Socials + Let's Connect */}
        <div className="hidden md:flex items-center gap-4">
          <SocialLinks />
          <Link
            to="/contact"
            className="group inline-flex items-center gap-1.5 rounded-md bg-white px-3.5 py-2 text-[12.5px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
          >
            <span>Let&apos;s Connect</span>
            <ArrowUpRight
              size={14}
              strokeWidth={2.2}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-9 w-9 items-center justify-center rounded-md border border-white/15 text-white transition-colors hover:bg-white/10 md:hidden"
        >
          {mobileOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="border-b border-white/10 bg-black/95 px-6 pb-6 pt-4 backdrop-blur-lg md:hidden"
          >
            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-md px-3 py-2.5 text-[15px] font-medium transition-colors ${
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-[#999999] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <SocialLinks />
              <Link
                to="/contact"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-md bg-white px-4 py-2 text-[13px] font-semibold text-black"
              >
                <span>Let&apos;s Connect</span>
                <ArrowUpRight size={14} strokeWidth={2.2} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
