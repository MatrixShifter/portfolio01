export type ContentStatus = 'draft' | 'published' | 'archived';

export type MediaCategory =
  | 'Profile'
  | 'Projects'
  | 'Experience'
  | 'Now'
  | 'Branding'
  | 'General';

export interface SiteSettingsRow {
  id: string;
  site_title: string;
  site_description: string;
  logo_text: string;
  brand_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  seo_title: string;
  seo_description: string;
  og_image_url: string | null;
  github_url: string;
  github_display: string;
  linkedin_url: string;
  linkedin_display: string;
  leetcode_url: string;
  leetcode_display: string;
  email: string;
  location: string;
  availability_status: string;
  footer_text: string;
  copyright_year: number;
  created_at: string;
  updated_at: string;
}

export interface HomeContentRow {
  id: string;
  eyebrow: string;
  headline_prefix: string;
  headline_highlight: string;
  description: string;
  primary_cta_label: string;
  primary_cta_url: string;
  secondary_cta_label: string;
  secondary_cta_url: string;
  scroll_label: string;
  availability_label: string | null;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface AboutContentRow {
  id: string;
  eyebrow: string;
  heading_prefix: string;
  heading_highlight: string;
  name: string;
  intro_text: string;
  biography: string | null;
  portrait_url: string | null;
  portrait_alt: string;
  portrait_position: string;
  status_badge_label: string;
  status_badge_subtext: string;
  info_education_title: string;
  info_education_subtitle: string;
  info_builder_title: string;
  info_builder_subtitle: string;
  info_goal_title: string;
  info_goal_subtitle: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface AboutCardRow {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  display_order: number;
  is_visible: boolean;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectRow {
  id: string;
  title: string;
  slug: string;
  subtitle: string;
  short_description: string;
  full_description: string | null;
  category: 'Products' | 'Client Work' | 'Hackathons';
  cover_image_url: string | null;
  cover_image_alt: string | null;
  technologies: string[];
  features: string[];
  github_url: string | null;
  live_demo_url: string | null;
  case_study_url: string | null;
  start_date: string | null;
  completion_date: string | null;
  is_featured: boolean;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface ProjectImageRow {
  id: string;
  project_id: string;
  image_url: string;
  alt_text: string;
  display_order: number;
  created_at: string;
}

export interface ExperienceRow {
  id: string;
  period_label: string;
  role_title: string;
  organization: string;
  organization_logo_url: string | null;
  cover_image_url: string | null;
  employment_type: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  location: string | null;
  description: string;
  responsibilities: string[];
  technologies: string[];
  icon_type: 'briefcase' | 'code' | 'education';
  external_link: string | null;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface NowContentRow {
  id: string;
  eyebrow: string;
  heading_prefix: string;
  heading_highlight: string;
  heading_suffix: string;
  subtitle: string;
  main_focus_badge: string;
  main_focus_title: string;
  main_focus_description: string;
  main_focus_logo_url: string | null;
  main_focus_tags: string[];
  main_focus_link: string;
  secondary_section_label: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface NowActivityRow {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  activity_status: string;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface NowCardRow {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  image_url: string | null;
  link_url: string | null;
  is_visible: boolean;
  display_order: number;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface ContactContentRow {
  id: string;
  eyebrow: string;
  heading_prefix: string;
  heading_highlight: string;
  description: string;
  card1_title: string;
  card1_description: string;
  card2_title: string;
  card2_description: string;
  form_heading: string;
  submit_button_label: string;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface MediaAssetRow {
  id: string;
  file_name: string;
  storage_path: string;
  public_url: string;
  category: MediaCategory;
  alt_text: string;
  mime_type: string;
  size_bytes: number;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}
