export type ProjectCategory = 'All' | 'Products' | 'Client Work' | 'Hackathons';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  tags: string[];
  url: string;
  image?: string;
  thumbnailVariant: 'triphubz' | 'rtr' | 'happiee' | 'crimpston' | 'lachimolala';
}

export const PROJECT_FILTERS: ProjectCategory[] = [
  'All',
  'Products',
  'Client Work',
  'Hackathons',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'triphubz',
    title: 'TripHubz',
    subtitle: 'Smart Budget Travel Planner',
    description:
      'Smart Budget Travel Planner for South India with itineraries, local connect and trip planning.',
    category: 'Products',
    tags: ['React', 'Supabase', 'Maps API'],
    url: 'https://github.com/MatrixShift',
    thumbnailVariant: 'triphubz',
  },
  {
    id: 'rtr-management',
    title: 'RTR Management',
    subtitle: 'Wholesale Management System',
    description:
      'Wholesale management system with inventory, payments and business reports.',
    category: 'Client Work',
    tags: ['React', 'TypeScript', 'Supabase'],
    url: 'https://github.com/MatrixShift',
    image: '/assets/projects/rtr-management.webp',
    thumbnailVariant: 'rtr',
  },
  {
    id: 'happiee-cakez',
    title: 'Happiee-Cakez',
    subtitle: 'Online Cake Ordering Platform',
    description:
      'Online cake ordering platform with product management and smooth ordering workflow.',
    category: 'Client Work',
    tags: ['React', 'Vite', 'Supabase'],
    url: 'https://github.com/MatrixShift',
    image: '/assets/projects/happiee-cakez.webp',
    thumbnailVariant: 'happiee',
  },
  {
    id: 'crimpston',
    title: 'Crimpston',
    subtitle: 'Digital Agency & Product Development',
    description:
      'Digital agency and product development studio building practical web apps and business tools.',
    category: 'Products',
    tags: ['React', 'TypeScript', 'Tailwind'],
    url: 'https://github.com/MatrixShift',
    image: '/assets/projects/crimpston.webp',
    thumbnailVariant: 'crimpston',
  },
  {
    id: 'lachimolala',
    title: 'Lachimolala 7 Days Cafe',
    subtitle: 'Cafe Website & Digital Menu',
    description:
      'Website for a 7 days a week cafe in Chennai with menu, gallery and location.',
    category: 'Client Work',
    tags: ['React', 'TypeScript', 'Vite'],
    url: 'https://github.com/MatrixShift',
    image: '/assets/projects/lachimolala.webp',
    thumbnailVariant: 'lachimolala',
  },
];
