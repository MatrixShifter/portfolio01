import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { CONTACT_INFO } from '../data/navigation';
import { EXPERIENCE_ITEMS } from '../data/experience';
import { PROJECTS } from '../data/projects';
import type {
  AboutCardRow,
  AboutContentRow,
  ContactContentRow,
  ExperienceRow,
  HomeContentRow,
  NowActivityRow,
  NowCardRow,
  NowContentRow,
  ProjectImageRow,
  ProjectRow,
  SiteSettingsRow,
} from '../types/cms';

export interface PublicCmsData {
  siteSettings: SiteSettingsRow | null;
  homeContent: HomeContentRow | null;
  aboutContent: AboutContentRow | null;
  aboutCards: AboutCardRow[];
  projects: ProjectRow[];
  projectImages: ProjectImageRow[];
  experiences: ExperienceRow[];
  nowContent: NowContentRow | null;
  nowActivities: NowActivityRow[];
  nowCards: NowCardRow[];
  contactContent: ContactContentRow | null;
}

interface CmsDataContextValue extends PublicCmsData {
  loading: boolean;
  error: string | null;
  refreshCms: (force?: boolean) => Promise<void>;
}

const NOW_ISO = '2026-01-01T00:00:00.000Z';

export const DEFAULT_SITE_SETTINGS: SiteSettingsRow = {
  id: 'default-site-settings',
  site_title: 'Vinoth V — Developer & Product Builder',
  site_description:
    'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston.',
  logo_text: 'V.',
  brand_name: 'Vinoth V',
  logo_url: null,
  favicon_url: null,
  seo_title: 'Vinoth V — Developer & Product Builder',
  seo_description:
    'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston.',
  og_image_url: null,
  github_url: CONTACT_INFO.githubUrl,
  github_display: CONTACT_INFO.githubDisplay,
  linkedin_url: CONTACT_INFO.linkedinUrl,
  linkedin_display: CONTACT_INFO.linkedinDisplay,
  leetcode_url: CONTACT_INFO.leetcodeUrl,
  leetcode_display: CONTACT_INFO.leetcodeDisplay,
  email: CONTACT_INFO.email,
  location: CONTACT_INFO.location,
  availability_status: 'Open to opportunities & collaborations',
  footer_text: 'Vinoth V. Built with precision.',
  copyright_year: new Date().getFullYear(),
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
};

export const DEFAULT_HOME_CONTENT: HomeContentRow = {
  id: 'default-home',
  eyebrow: 'DEVELOPER / ENTREPRENEUR / PRODUCT BUILDER',
  headline_prefix: 'I build digital\nproducts that\nsolve',
  headline_highlight: 'real problems.',
  description:
    'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston. I turn ideas into practical products from travel platforms to business management tools.',
  primary_cta_label: 'View My Work',
  primary_cta_url: '#projects',
  secondary_cta_label: 'About Me',
  secondary_cta_url: '#about',
  scroll_label: 'Scroll to explore',
  availability_label: null,
  status: 'published',
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
};

export const DEFAULT_ABOUT_CONTENT: AboutContentRow = {
  id: 'default-about',
  eyebrow: 'ABOUT ME',
  heading_prefix: 'Builder at',
  heading_highlight: 'Heart.',
  name: 'Vinoth V',
  intro_text:
    "I'm a Computer Science Engineering student who builds web applications, scalable digital products and practical software solutions.",
  biography:
    'Founder of Crimpston, focused on shipping useful products, clean engineering and continuous execution.',
  portrait_url: '/assets/profile-portrait.jpg',
  portrait_alt: 'Vinoth V portrait',
  portrait_position: 'object-top',
  status_badge_label: 'Available for collaborations',
  status_badge_subtext: 'Open to product & engineering work',
  info_education_title: 'CSE (3rd Year)',
  info_education_subtitle: 'BE Computer Science',
  info_builder_title: 'Product Builder',
  info_builder_subtitle: 'Building digital products',
  info_goal_title: 'Current Goal',
  info_goal_subtitle: 'Build, Grow, Scale',
  status: 'published',
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
};

export const DEFAULT_ABOUT_CARDS: AboutCardRow[] = [
  {
    id: 'about-card-1',
    title: 'Development',
    description: 'Full-stack web apps with modern technologies.',
    icon_name: 'Code2',
    display_order: 1,
    is_visible: true,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'about-card-2',
    title: 'Product Building',
    description: 'Turn ideas into usable and scalable products.',
    icon_name: 'Layers',
    display_order: 2,
    is_visible: true,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'about-card-3',
    title: 'Business',
    description: 'Explore, validate and build sustainable businesses.',
    icon_name: 'BarChart3',
    display_order: 3,
    is_visible: true,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'about-card-4',
    title: 'AI / ML',
    description: 'Learning and applying AI to create real-world solutions.',
    icon_name: 'Brain',
    display_order: 4,
    is_visible: true,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
];

export const DEFAULT_PROJECTS: ProjectRow[] = PROJECTS.map((p, index) => ({
  id: p.id,
  title: p.title,
  slug: p.id,
  subtitle: p.subtitle,
  short_description: p.description,
  full_description: p.description,
  category: p.category,
  cover_image_url: p.image ?? null,
  cover_image_alt: p.title,
  technologies: p.tags,
  features: [],
  github_url: p.url,
  live_demo_url: null,
  case_study_url: null,
  start_date: null,
  completion_date: null,
  is_featured: index < 3,
  display_order: index + 1,
  status: 'published',
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
}));

export const DEFAULT_EXPERIENCES: ExperienceRow[] = EXPERIENCE_ITEMS.map(
  (e, index) => ({
    id: e.id,
    period_label: e.period,
    role_title: e.title,
    organization: e.organization,
    organization_logo_url: null,
    cover_image_url: null,
    employment_type: null,
    start_date: null,
    end_date: null,
    is_current: true,
    location: null,
    description: e.description,
    responsibilities: [],
    technologies: [],
    icon_type: e.iconType,
    external_link: e.link ?? null,
    display_order: index + 1,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  }),
);

export const DEFAULT_NOW_CONTENT: NowContentRow = {
  id: 'default-now',
  eyebrow: 'NOW',
  heading_prefix: 'What I’m',
  heading_highlight: 'Focused On',
  heading_suffix: 'Right Now.',
  subtitle:
    'Building products, improving daily and growing as a developer and entrepreneur.',
  main_focus_badge: 'Main Focus',
  main_focus_title: 'Building Crimpston',
  main_focus_description:
    'Working on growing Crimpston into a strong digital product and technology company. Developing solutions for businesses, improving execution and building long-term value.',
  main_focus_logo_url: null,
  main_focus_tags: ['Product', 'Business', 'Growth'],
  main_focus_link: '#projects',
  secondary_section_label: 'Also Working On',
  status: 'published',
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
};

export const DEFAULT_NOW_ACTIVITIES: NowActivityRow[] = [
  {
    id: 'now-act-1',
    title: 'DSA & Problem Solving',
    description: 'Daily practice, patterns and consistency.',
    icon_name: 'Code2',
    activity_status: 'Ongoing',
    display_order: 1,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'now-act-2',
    title: 'AI / ML Learning',
    description: 'Building projects and improving my fundamentals.',
    icon_name: 'Brain',
    activity_status: 'Ongoing',
    display_order: 2,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'now-act-3',
    title: 'Product & Business',
    description: 'Learning product, sales and business execution.',
    icon_name: 'BookOpen',
    activity_status: 'Ongoing',
    display_order: 3,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
];

export const DEFAULT_NOW_CARDS: NowCardRow[] = [
  {
    id: 'now-card-1',
    title: 'Client Projects',
    description: 'Delivering and maintaining products for real clients.',
    icon_name: 'Laptop',
    image_url: null,
    link_url: null,
    is_visible: true,
    display_order: 1,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'now-card-2',
    title: 'Product Experiments',
    description: 'Trying new ideas and building small products.',
    icon_name: 'Box',
    image_url: null,
    link_url: null,
    is_visible: true,
    display_order: 2,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'now-card-3',
    title: 'Learning & Upskilling',
    description: 'System Design, AI and advanced development.',
    icon_name: 'GraduationCap',
    image_url: null,
    link_url: null,
    is_visible: true,
    display_order: 3,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
  {
    id: 'now-card-4',
    title: 'Health & Discipline',
    description: 'Gym, reading and building long-term habits.',
    icon_name: 'Dumbbell',
    image_url: null,
    link_url: null,
    is_visible: true,
    display_order: 4,
    status: 'published',
    created_at: NOW_ISO,
    updated_at: NOW_ISO,
  },
];

export const DEFAULT_CONTACT_CONTENT: ContactContentRow = {
  id: 'default-contact',
  eyebrow: 'CONTACT',
  heading_prefix: 'Let’s',
  heading_highlight: 'Build',
  description:
    'Have a project, idea, collaboration or opportunity in mind? Feel free to reach out.',
  card1_title: 'Build With Me',
  card1_description: 'Looking for a developer or product builder for your idea?',
  card2_title: 'Collaborate & Connect',
  card2_description:
    'Open to tech discussions, startups, internships and freelance projects.',
  form_heading: 'Send a Message',
  submit_button_label: 'Send Message',
  status: 'published',
  created_at: NOW_ISO,
  updated_at: NOW_ISO,
};

const INITIAL_DATA: PublicCmsData = {
  siteSettings: DEFAULT_SITE_SETTINGS,
  homeContent: DEFAULT_HOME_CONTENT,
  aboutContent: DEFAULT_ABOUT_CONTENT,
  aboutCards: DEFAULT_ABOUT_CARDS,
  projects: DEFAULT_PROJECTS,
  projectImages: [],
  experiences: DEFAULT_EXPERIENCES,
  nowContent: DEFAULT_NOW_CONTENT,
  nowActivities: DEFAULT_NOW_ACTIVITIES,
  nowCards: DEFAULT_NOW_CARDS,
  contactContent: DEFAULT_CONTACT_CONTENT,
};

const CMS_CACHE_KEY = 'cms_public_cache_v1';
const CMS_CACHE_TTL_MS = 5 * 60 * 1000;

export function invalidateCmsCache(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(CMS_CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

interface CachedCmsPayload {
  timestamp: number;
  data: PublicCmsData;
}

function readCachedCms(): CachedCmsPayload | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CMS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedCmsPayload;
    if (!parsed || typeof parsed.timestamp !== 'number' || !parsed.data) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedCms(data: PublicCmsData): void {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedCmsPayload = { timestamp: Date.now(), data };
    window.sessionStorage.setItem(CMS_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or restricted-mode errors
  }
}

const CmsDataContext = createContext<CmsDataContextValue | undefined>(undefined);

export const CmsDataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [data, setData] = useState<PublicCmsData>(
    () => readCachedCms()?.data ?? INITIAL_DATA,
  );
  const [loading, setLoading] = useState<boolean>(
    () => isSupabaseConfigured && !readCachedCms(),
  );
  const [error, setError] = useState<string | null>(null);

  const refreshCms = useCallback(async (force = false) => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    if (!force) {
      const cached = readCachedCms();
      if (cached && Date.now() - cached.timestamp < CMS_CACHE_TTL_MS) {
        setLoading(false);
        return;
      }
    }

    setLoading(true);
    setError(null);

    try {
      const [
        siteRes,
        homeRes,
        aboutRes,
        aboutCardsRes,
        projectsRes,
        projectImagesRes,
        experiencesRes,
        nowRes,
        nowActivitiesRes,
        nowCardsRes,
        contactRes,
      ] = await Promise.all([
        supabase
          .from('site_settings')
          .select('*')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('home_content')
          .select('*')
          .eq('status', 'published')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('about_content')
          .select('*')
          .eq('status', 'published')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('about_cards')
          .select('*')
          .eq('status', 'published')
          .eq('is_visible', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('projects')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true }),
        supabase
          .from('project_images')
          .select('*')
          .order('display_order', { ascending: true }),
        supabase
          .from('experiences')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true }),
        supabase
          .from('now_content')
          .select('*')
          .eq('status', 'published')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from('now_activities')
          .select('*')
          .eq('status', 'published')
          .order('display_order', { ascending: true }),
        supabase
          .from('now_cards')
          .select('*')
          .eq('status', 'published')
          .eq('is_visible', true)
          .order('display_order', { ascending: true }),
        supabase
          .from('contact_content')
          .select('*')
          .eq('status', 'published')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      const nextSite =
        (siteRes.data as SiteSettingsRow | null) ?? DEFAULT_SITE_SETTINGS;

      const nextData: PublicCmsData = {
        siteSettings: nextSite,
        homeContent:
          (homeRes.data as HomeContentRow | null) ?? DEFAULT_HOME_CONTENT,
        aboutContent:
          (aboutRes.data as AboutContentRow | null) ?? DEFAULT_ABOUT_CONTENT,
        aboutCards:
          aboutCardsRes.data && aboutCardsRes.data.length > 0
            ? (aboutCardsRes.data as AboutCardRow[])
            : DEFAULT_ABOUT_CARDS,
        projects:
          projectsRes.data && projectsRes.data.length > 0
            ? (projectsRes.data as ProjectRow[])
            : DEFAULT_PROJECTS,
        projectImages: (projectImagesRes.data as ProjectImageRow[]) ?? [],
        experiences:
          experiencesRes.data && experiencesRes.data.length > 0
            ? (experiencesRes.data as ExperienceRow[])
            : DEFAULT_EXPERIENCES,
        nowContent:
          (nowRes.data as NowContentRow | null) ?? DEFAULT_NOW_CONTENT,
        nowActivities:
          nowActivitiesRes.data && nowActivitiesRes.data.length > 0
            ? (nowActivitiesRes.data as NowActivityRow[])
            : DEFAULT_NOW_ACTIVITIES,
        nowCards:
          nowCardsRes.data && nowCardsRes.data.length > 0
            ? (nowCardsRes.data as NowCardRow[])
            : DEFAULT_NOW_CARDS,
        contactContent:
          (contactRes.data as ContactContentRow | null) ??
          DEFAULT_CONTACT_CONTENT,
      };

      setData(nextData);
      writeCachedCms(nextData);

      // Sync SEO title, description, Open Graph & favicon dynamically from site_settings
      if (typeof document !== 'undefined') {
        const title = nextSite.seo_title || nextSite.site_title;
        const description =
          nextSite.seo_description || nextSite.site_description;
        if (title) {
          document.title = title;
          document
            .querySelector('meta[property="og:title"]')
            ?.setAttribute('content', title);
        }
        if (description) {
          document
            .querySelector('meta[name="description"]')
            ?.setAttribute('content', description);
          document
            .querySelector('meta[property="og:description"]')
            ?.setAttribute('content', description);
        }
        if (nextSite.og_image_url) {
          let ogImg = document.querySelector('meta[property="og:image"]');
          if (!ogImg) {
            ogImg = document.createElement('meta');
            ogImg.setAttribute('property', 'og:image');
            document.head.appendChild(ogImg);
          }
          ogImg.setAttribute('content', nextSite.og_image_url);
        }
        if (nextSite.favicon_url) {
          const customFavicon = nextSite.favicon_url.trim();
          const iconLinks = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]');
          iconLinks.forEach((link, idx) => {
            if (idx === 0) {
              link.setAttribute('href', customFavicon);
              if (!customFavicon.toLowerCase().includes('.svg')) {
                link.removeAttribute('type');
              }
            } else {
              link.remove();
            }
          });
        }
      }
    } catch {
      setError('Unable to load live CMS content. Showing cached defaults.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCms();
  }, [refreshCms]);

  const contextValue = useMemo<CmsDataContextValue>(
    () => ({ ...data, loading, error, refreshCms }),
    [data, loading, error, refreshCms],
  );

  return (
    <CmsDataContext.Provider value={contextValue}>
      {children}
    </CmsDataContext.Provider>
  );
};

export function useCmsData(): CmsDataContextValue {
  const ctx = useContext(CmsDataContext);
  if (!ctx) {
    throw new Error('useCmsData must be used inside CmsDataProvider');
  }
  return ctx;
}
