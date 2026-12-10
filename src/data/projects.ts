export type ProjectCategory = 'All' | 'Products' | 'Client Work' | 'Hackathons';

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: Exclude<ProjectCategory, 'All'>;
  tags: string[];
  url: string;
  thumbnailVariant: 'triphubz' | 'rtr' | 'happiee';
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
      'Smart Budget Travel Planner. Travel planner for budget travelers in South India with itinerary, local connect and more.',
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
    thumbnailVariant: 'rtr',
  },
  {
    id: 'happiee-cakez',
    title: 'Happiee-Cakez',
    subtitle: 'Online Cake Ordering Platform',
    description:
      'Online cake ordering platform with product management and smooth flow.',
    category: 'Client Work',
    tags: ['React', 'Vite', 'Supabase'],
    url: 'https://github.com/MatrixShift',
    thumbnailVariant: 'happiee',
  },
];
