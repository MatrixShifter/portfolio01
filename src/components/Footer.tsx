import React from 'react';
import { Link } from 'react-router-dom';
import { CONTACT_INFO } from '../data/navigation';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-black py-5">
      <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-3 px-5 text-[12px] text-[#777777] sm:flex-row sm:px-8 lg:px-12">
        <p>
          &copy; {new Date().getFullYear()} Vinoth V. Built with precision.
        </p>
        <div className="flex items-center gap-5">
          <a
            href={CONTACT_INFO.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            GitHub
          </a>
          <a
            href={CONTACT_INFO.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            LinkedIn
          </a>
          <Link to="/contact" className="transition-colors hover:text-white">
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
};
