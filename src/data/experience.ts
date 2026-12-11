export interface ExperienceItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  iconType: 'briefcase' | 'code' | 'education';
  link?: string;
}

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'crimpston',
    period: '2026 — Present',
    title: 'Founder & Developer',
    organization: 'Crimpston',
    description:
      'Building digital products and delivering technology solutions for businesses. Working across product development, client relationships and business growth.',
    iconType: 'briefcase',
    link: '#projects',
  },
  {
    id: 'freelance',
    period: '2025 — Present',
    title: 'Product Development & Freelance',
    organization: 'Independent',
    description:
      'Designing and developing websites and web applications for real-world clients, focusing on practical solutions and user experience.',
    iconType: 'code',
    link: '#projects',
  },
  {
    id: 'education',
    period: '2024 — Present',
    title: 'BE — Computer Science Engineering',
    organization: 'Engineering Student',
    description:
      'Pursuing Computer Science Engineering while developing skills in data structures, software engineering, product development and AI.',
    iconType: 'education',
    link: '#about',
  },
];
