import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Mail,
  MapPin,
  Rocket,
  Handshake,
  MessageSquare,
  Send,
  ArrowUpRight,
  AlertCircle,
  Info,
} from 'lucide-react';
import { GeometricBackground } from '../components/GeometricBackground';
import { GitHubIcon, LinkedInIcon, LeetCodeIcon } from '../components/SocialLinks';
import { CONTACT_INFO } from '../data/navigation';
import {
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_SITE_SETTINGS,
  useCmsData,
} from '../contexts/CmsDataContext';

interface FormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const Contact: React.FC = () => {
  const { contactContent, siteSettings } = useCmsData();
  const content = contactContent ?? DEFAULT_CONTACT_CONTENT;
  const site = siteSettings ?? DEFAULT_SITE_SETTINGS;
  const targetEmail = site.email || CONTACT_INFO.email;
  const [values, setValues] = useState<FormValues>({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
    if (notice) setNotice(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!values.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!EMAIL_REGEX.test(values.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!values.subject.trim()) {
      setError('Please enter a subject.');
      return;
    }
    if (values.message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);

    const mailtoSubject = encodeURIComponent(values.subject.trim());
    const mailtoBody = encodeURIComponent(
      `Name: ${values.name.trim()}\nEmail: ${values.email.trim()}\n\n${values.message.trim()}`,
    );
    window.location.href = `mailto:${targetEmail}?subject=${mailtoSubject}&body=${mailtoBody}`;

    setSubmitting(false);
    setNotice(
      `Opened your email client to send directly to ${targetEmail}. (No backend form API is configured on this static site.)`,
    );
  };

  return (
    <section
      id="contact"
      className="relative flex min-h-[calc(100vh-70px)] scroll-mt-[96px] items-center overflow-hidden border-t border-white/[0.06] bg-black py-16 sm:py-24"
    >
      <GeometricBackground variant="contact" />

      <div className="relative z-10 mx-auto w-full max-w-[1220px] px-5 sm:px-8 lg:px-12">
        {/* MAIN TWO-COLUMN LAYOUT */}
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* LEFT COLUMN — INTRODUCTION */}
          <div className="lg:col-span-5">
            <motion.p
              initial={{ opacity: 0, y: -18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#BDBDBD]"
            >
              {content.eyebrow}
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 text-[36px] font-bold leading-[1.15] tracking-[-0.03em] text-white sm:text-[42px] lg:text-[46px]"
            >
              {content.heading_prefix}{' '}
              <span className="mt-1 inline-block bg-white px-3 py-0.5 italic font-extrabold tracking-[-0.03em] text-black">
                {content.heading_highlight}
              </span>
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mt-5 max-w-[400px] text-[15px] leading-[1.68] text-[#A3A3A3]"
            >
              {content.description}
            </motion.p>

            {/* TWO SMALL GLASS CARDS */}
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: 0.18 }}
                style={{
                  background: 'rgba(20, 20, 20, 0.7)',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                }}
                className="flex items-center gap-3.5 rounded-2xl border border-white/[0.14] p-4 transition-colors duration-200 hover:border-white/30"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white">
                  <Rocket size={18} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-semibold text-white">
                    {content.card1_title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-[#8E8E8E]">
                    {content.card1_description}
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: 0.24 }}
                style={{
                  background: 'rgba(20, 20, 20, 0.7)',
                  backdropFilter: 'blur(14px)',
                  WebkitBackdropFilter: 'blur(14px)',
                }}
                className="flex items-center gap-3.5 rounded-2xl border border-white/[0.14] p-4 transition-colors duration-200 hover:border-white/30"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white">
                  <Handshake size={18} strokeWidth={1.6} />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-semibold text-white">
                    {content.card2_title}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-[#8E8E8E]">
                    {content.card2_description}
                  </p>
                </div>
              </motion.div>
            </div>
          </div>

          {/* RIGHT COLUMN — GLASSMORPHISM CONTACT FORM */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.16 }}
            transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            style={{
              background: 'rgba(16, 16, 16, 0.72)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
            }}
            className="rounded-[22px] border border-white/[0.16] p-6 sm:p-8 lg:col-span-7"
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.16] bg-white/[0.06] text-white">
                <MessageSquare size={16} strokeWidth={1.7} />
              </span>
              <h3 className="text-[18px] font-bold tracking-tight text-white">
                {content.form_heading}
              </h3>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="sr-only">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    placeholder="Your Name"
                    value={values.name}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-[#777777] transition-colors focus:border-white/45 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="sr-only">
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder="Your Email"
                    value={values.email}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-[#777777] transition-colors focus:border-white/45 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="sr-only">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="Subject"
                  value={values.subject}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-[#777777] transition-colors focus:border-white/45 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="sr-only">
                  Your Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  placeholder="Your Message"
                  value={values.message}
                  onChange={handleChange}
                  className="w-full resize-none rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-3 text-[13.5px] text-white placeholder:text-[#777777] transition-colors focus:border-white/45 focus:outline-none"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.06] px-3.5 py-2.5 text-[12.5px] text-white"
                >
                  <AlertCircle size={15} className="shrink-0 text-white" />
                  <span>{error}</span>
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-white/20 bg-white/[0.05] px-3.5 py-2.5 text-[12.5px] text-[#E5E5E5]"
                >
                  <Info size={15} className="mt-0.5 shrink-0 text-white" />
                  <span>{notice}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="group flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-3.5 text-[13.5px] font-semibold tracking-tight text-black transition-all duration-200 hover:bg-[#E5E5E5] active:scale-[0.99] disabled:opacity-60"
              >
                <Send size={14} strokeWidth={2} />
                <span>
                  {submitting ? 'Opening Email...' : content.submit_button_label}
                </span>
                <ArrowUpRight
                  size={15}
                  strokeWidth={2.2}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </form>
          </motion.div>
        </div>

        {/* WIDE HORIZONTAL CONTACT INFORMATION BAR */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={{ duration: 0.65, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: 'rgba(16, 16, 16, 0.7)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
          }}
          className="mt-10 grid grid-cols-1 gap-6 rounded-[20px] border border-white/[0.14] p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-5 lg:gap-0"
        >
          {/* GitHub */}
          <a
            href={site.github_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3.5 lg:pr-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors group-hover:border-white/35">
              <GitHubIcon size={18} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white">GitHub</p>
              <p className="truncate text-[12px] text-[#8E8E8E] transition-colors group-hover:text-white">
                {site.github_display}
              </p>
            </div>
          </a>

          {/* LinkedIn */}
          <a
            href={site.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3.5 lg:border-l lg:border-white/[0.1] lg:px-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors group-hover:border-white/35">
              <LinkedInIcon size={17} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white">LinkedIn</p>
              <p className="truncate text-[12px] text-[#8E8E8E] transition-colors group-hover:text-white">
                {site.linkedin_display}
              </p>
            </div>
          </a>

          {/* LeetCode */}
          <a
            href={site.leetcode_url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-3.5 lg:border-l lg:border-white/[0.1] lg:px-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors group-hover:border-white/35">
              <LeetCodeIcon size={17} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white">LeetCode</p>
              <p className="truncate text-[12px] text-[#8E8E8E] transition-colors group-hover:text-white">
                {site.leetcode_display}
              </p>
            </div>
          </a>

          {/* Email */}
          <a
            href={`mailto:${targetEmail}`}
            className="group flex items-center gap-3.5 lg:border-l lg:border-white/[0.1] lg:px-4"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white transition-colors group-hover:border-white/35">
              <Mail size={17} strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white">Email</p>
              <p className="truncate text-[12px] text-[#8E8E8E] transition-colors group-hover:text-white">
                {targetEmail}
              </p>
            </div>
          </a>

          {/* Location */}
          <div className="flex items-center gap-3.5 lg:border-l lg:border-white/[0.1] lg:pl-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.14] bg-white/[0.06] text-white">
              <MapPin size={17} strokeWidth={1.7} />
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-white">Location</p>
              <p className="truncate text-[12px] text-[#8E8E8E]">
                {site.location}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
