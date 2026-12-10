import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  Calendar,
  MapPin,
  Check,
  Copy,
} from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from '../components/SocialLinks';
import { GeometricBackground } from '../components/GeometricBackground';
import { SectionHeading } from '../components/SectionHeading';
import { CONTACT_INFO } from '../data/navigation';

export const Contact: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(CONTACT_INFO.email).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-black pt-[70px]">
      <GeometricBackground variant="contact" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 py-16 sm:px-8 sm:py-24 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Column */}
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="CONTACT"
              title="Let's Build Something Together."
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-5 max-w-[460px] text-[15px] leading-[1.68] text-[#A3A3A3]"
            >
              Have an idea, project or business requirement? I&apos;d love to
              hear from you.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2 }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="inline-flex items-center gap-2.5 rounded-md bg-white px-5 py-3 text-[13px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.98]"
              >
                <Mail size={15} strokeWidth={2} />
                <span>Get in Touch</span>
              </a>

              <a
                href={`mailto:${CONTACT_INFO.email}?subject=Book%20a%20Call%20%E2%80%94%20Project%20Discussion`}
                className="inline-flex items-center gap-2.5 rounded-md border border-white/25 bg-black/60 px-5 py-3 text-[13px] font-medium tracking-tight text-white transition-all duration-200 hover:border-white/60 hover:bg-white/[0.06] active:scale-[0.98]"
              >
                <Calendar size={15} strokeWidth={1.8} />
                <span>Book a Call</span>
              </a>
            </motion.div>
          </div>

          {/* Right Column: Contact Details with thin vertical separator */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="border-t border-white/[0.12] pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-12 lg:pt-0"
          >
            <ul className="space-y-5">
              <li>
                <a
                  href={CONTACT_INFO.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 text-[14px] text-[#BDBDBD] transition-colors hover:text-white"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white transition-colors group-hover:border-white/45">
                    <GitHubIcon size={16} />
                  </span>
                  <span>{CONTACT_INFO.githubDisplay}</span>
                </a>
              </li>

              <li>
                <a
                  href={CONTACT_INFO.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 text-[14px] text-[#BDBDBD] transition-colors hover:text-white"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.03] text-white transition-colors group-hover:border-white/45">
                    <LinkedInIcon size={15} />
                  </span>
                  <span>{CONTACT_INFO.linkedinDisplay}</span>
                </a>
              </li>

              <li>
                <div className="flex items-center justify-between gap-3">
                  <a
                    href={`mailto:${CONTACT_INFO.email}`}
                    className="group flex items-center gap-4 text-[14px] text-[#BDBDBD] transition-colors hover:text-white"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/[0.03] text-white transition-colors group-hover:border-white/45">
                      <Mail size={16} strokeWidth={1.8} />
                    </span>
                    <span>{CONTACT_INFO.email}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label="Copy email address"
                    className="flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-[#777777] transition-colors hover:border-white/30 hover:text-white"
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              </li>

              <li className="flex items-center gap-4 text-[14px] text-[#BDBDBD]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.03] text-white">
                  <MapPin size={16} strokeWidth={1.8} />
                </span>
                <span>{CONTACT_INFO.location}</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
