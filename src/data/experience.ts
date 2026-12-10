export interface ExperienceItem {
  id: string;
  period: string;
  title: string;
  description: string;
  iconType: 'crimpston' | 'code' | 'education';
  link?: string;
}

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'crimpston',
    period: '2026 – Present',
    title: 'Founder & Developer — Crimpston',
    description: 'Building digital products for small businesses.',
    iconType: 'crimpston',
    link: '/projects',
  },
  {
    id: 'freelance',
    period: '2025 – Present',
    title: 'Product Development & Freelance',
    description: 'Delivered websites and web apps for real clients.',
    iconType: 'code',
    link: '/projects',
  },
  {
    id: 'education',
    period: '2024 – Present',
    title: 'BE — Computer Science Engineering',
    description: 'Currently pursuing engineering, focused on DSA, Product and AI.',
    iconType: 'education',
    link: '/about',
  },
];
