export interface NavItem {
  label: string;
  path: string;
}

export interface ContactInfo {
  githubUrl: string;
  githubDisplay: string;
  linkedinUrl: string;
  linkedinDisplay: string;
  email: string;
  location: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Projects', path: '/projects' },
  { label: 'Experience', path: '/experience' },
  { label: 'Now', path: '/now' },
];

export const HERO_SECTION_INDICATORS = [
  { id: '01', label: 'Home', path: '/' },
  { id: '02', label: 'About', path: '/about' },
  { id: '03', label: 'Projects', path: '/projects' },
  { id: '04', label: 'Experience', path: '/experience' },
];

export const CONTACT_INFO: ContactInfo = {
  githubUrl: 'https://github.com/MatrixShift',
  githubDisplay: 'github.com/MatrixShift',
  linkedinUrl: 'https://linkedin.com/in/vinoth-v',
  linkedinDisplay: 'linkedin.com/in/vinoth-v',
  email: 'vino.dev@gmail.com',
  location: 'Chennai, India',
};
