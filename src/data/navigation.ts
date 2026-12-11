export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface ContactInfo {
  githubUrl: string;
  githubDisplay: string;
  linkedinUrl: string;
  linkedinDisplay: string;
  leetcodeUrl: string;
  leetcodeDisplay: string;
  email: string;
  location: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'now', label: 'Now', href: '#now' },
];

export const HERO_SECTION_INDICATORS = [
  { id: '01', sectionId: 'home', label: 'Home', href: '#home' },
  { id: '02', sectionId: 'about', label: 'About', href: '#about' },
  { id: '03', sectionId: 'projects', label: 'Projects', href: '#projects' },
  { id: '04', sectionId: 'experience', label: 'Experience', href: '#experience' },
];

export const CONTACT_INFO: ContactInfo = {
  githubUrl: 'https://github.com/MatrixShift',
  githubDisplay: 'github.com/MatrixShift',
  linkedinUrl: 'https://linkedin.com/in/vinoth-v',
  linkedinDisplay: 'linkedin.com/in/vinoth-v',
  leetcodeUrl: 'https://leetcode.com/u/vinoth-2007/',
  leetcodeDisplay: 'leetcode.com/u/vinoth-2007',
  email: 'vino.dev@gmail.com',
  location: 'Chennai, India',
};

export function scrollToSection(sectionId: string, pushHistory = true): void {
  const el = document.getElementById(sectionId);
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (pushHistory && window.location.hash !== `#${sectionId}`) {
      window.history.pushState(null, '', `#${sectionId}`);
    }
  }
}
