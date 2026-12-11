import React from 'react';
import { CONTACT_INFO, scrollToSection } from '../data/navigation';
import { useCmsData } from '../contexts/CmsDataContext';

export const Footer: React.FC = () => {
  const { siteSettings } = useCmsData();
  const year = siteSettings?.copyright_year || new Date().getFullYear();
  const footerText = siteSettings?.footer_text || 'Vinoth V. Built with precision.';
  const githubUrl = siteSettings?.github_url || CONTACT_INFO.githubUrl;
  const linkedinUrl = siteSettings?.linkedin_url || CONTACT_INFO.linkedinUrl;

  return (
    <footer className="relative z-10 border-t border-white/[0.08] bg-black py-5">
      <div className="mx-auto flex max-w-[1220px] flex-col items-center justify-between gap-3 px-5 text-[12px] text-[#777777] sm:flex-row sm:px-8 lg:px-12">
        <p>
          &copy; {year} {footerText}
        </p>
        <div className="flex items-center gap-5">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            GitHub
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-white"
          >
            LinkedIn
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('contact');
            }}
            className="transition-colors hover:text-white"
          >
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
};
