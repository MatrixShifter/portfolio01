-- ============================================================================
-- seed.sql — Idempotent Initial Seed of Existing Portfolio Content
-- Safe to run multiple times without creating duplicate records.
-- ============================================================================

-- 1. Site Settings
INSERT INTO public.site_settings (
  id, site_title, site_description, logo_text, brand_name,
  seo_title, seo_description,
  github_url, github_display,
  linkedin_url, linkedin_display,
  leetcode_url, leetcode_display,
  email, location, availability_status, footer_text, copyright_year
)
VALUES (
  '00000000-0000-4000-8000-000000000001',
  'Vinoth V — Developer, Entrepreneur & Product Builder',
  'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston. I turn ideas into practical products from travel platforms to business management tools.',
  'V.',
  'Vinoth V',
  'Vinoth V — Developer, Entrepreneur & Product Builder',
  'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston.',
  'https://github.com/MatrixShift',
  'github.com/MatrixShift',
  'https://linkedin.com/in/vinoth-v',
  'linkedin.com/in/vinoth-v',
  'https://leetcode.com/u/vinoth-2007/',
  'leetcode.com/u/vinoth-2007',
  'vino.dev@gmail.com',
  'Chennai, India',
  'Products · Business · AI',
  'Vinoth V. Built with precision.',
  2026
)
ON CONFLICT (id) DO NOTHING;

-- 2. Home Content
INSERT INTO public.home_content (
  id, eyebrow, headline_prefix, headline_highlight, description,
  primary_cta_label, primary_cta_url,
  secondary_cta_label, secondary_cta_url,
  scroll_label, availability_label, status
)
VALUES (
  '00000000-0000-4000-8000-000000000002',
  'DEVELOPER / ENTREPRENEUR / PRODUCT BUILDER',
  'I build digital products that solve',
  'real problems.',
  'Computer Science Engineer, Full-Stack Developer and Founder of Crimpston. I turn ideas into practical products from travel platforms to business management tools.',
  'View My Work',
  '#projects',
  'About Me',
  '#about',
  'Scroll to explore',
  'Building Products · Business · AI',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 3. About Content
INSERT INTO public.about_content (
  id, eyebrow, heading_prefix, heading_highlight, name,
  intro_text, portrait_url, portrait_alt, portrait_position,
  status_badge_label, status_badge_subtext,
  info_education_title, info_education_subtitle,
  info_builder_title, info_builder_subtitle,
  info_goal_title, info_goal_subtitle,
  status
)
VALUES (
  '00000000-0000-4000-8000-000000000003',
  'ABOUT ME',
  'I''m',
  'Vinoth V',
  'Vinoth V',
  'I''m a Computer Science Engineering student, developer and founder of Crimpston. I build digital products, explore AI, and solve real-world problems with technology and business thinking.',
  '/assets/about/portrait.jpg',
  'Vinoth V',
  'center',
  'Building',
  'Products · Business · AI',
  'CSE (3rd Year)',
  'BE Computer Science',
  'Product Builder',
  'Building digital products',
  'Current Goal',
  'Build, Grow, Scale',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 4. About Skill Cards
INSERT INTO public.about_cards (id, title, description, icon_name, display_order, is_visible, status)
VALUES
  ('00000000-0000-4000-8000-000000000101', 'Development', 'Full-stack web apps with modern technologies.', 'Code2', 1, true, 'published'),
  ('00000000-0000-4000-8000-000000000102', 'Product Building', 'Turn ideas into usable and scalable products.', 'Layers', 2, true, 'published'),
  ('00000000-0000-4000-8000-000000000103', 'Business', 'Explore, validate and build sustainable businesses.', 'BarChart3', 3, true, 'published'),
  ('00000000-0000-4000-8000-000000000104', 'AI / ML', 'Learning and applying AI to create real-world solutions.', 'Brain', 4, true, 'published')
ON CONFLICT (id) DO NOTHING;

-- 5. Projects
INSERT INTO public.projects (
  id, title, slug, subtitle, short_description, category,
  cover_image_url, cover_image_alt, technologies, github_url,
  is_featured, display_order, status
)
VALUES
  (
    '00000000-0000-4000-8000-000000000201',
    'TripHubz',
    'triphubz',
    'Smart Budget Travel Planner',
    'Smart Budget Travel Planner for South India with itineraries, local connect and trip planning.',
    'Products',
    NULL,
    'TripHubz preview',
    ARRAY['React', 'Supabase', 'Maps API'],
    'https://github.com/MatrixShift',
    true,
    1,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000202',
    'RTR Management',
    'rtr-management',
    'Wholesale Management System',
    'Wholesale management system with inventory, payments and business reports.',
    'Client Work',
    '/assets/projects/rtr-management.webp',
    'RTR Management preview',
    ARRAY['React', 'TypeScript', 'Supabase'],
    'https://github.com/MatrixShift',
    true,
    2,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000203',
    'Happiee-Cakez',
    'happiee-cakez',
    'Online Cake Ordering Platform',
    'Online cake ordering platform with product management and smooth ordering workflow.',
    'Client Work',
    '/assets/projects/happiee-cakez.jpg',
    'Happiee-Cakez preview',
    ARRAY['React', 'Vite', 'Supabase'],
    'https://github.com/MatrixShift',
    true,
    3,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000204',
    'Crimpston',
    'crimpston',
    'Digital Agency & Product Development',
    'Digital agency and product development studio building practical web apps and business tools.',
    'Products',
    '/assets/projects/crimpston.png',
    'Crimpston preview',
    ARRAY['React', 'TypeScript', 'Tailwind'],
    'https://github.com/MatrixShift',
    true,
    4,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000205',
    'Lachimolala 7 Days Cafe',
    'lachimolala-7-days-cafe',
    'Cafe Website & Digital Menu',
    'Website for a 7 days a week cafe in Chennai with menu, gallery and location.',
    'Client Work',
    '/assets/projects/lachimolala.webp',
    'Lachimolala 7 Days Cafe preview',
    ARRAY['React', 'TypeScript', 'Vite'],
    'https://github.com/MatrixShift',
    false,
    5,
    'published'
  )
ON CONFLICT (slug) DO NOTHING;

-- 6. Experiences
INSERT INTO public.experiences (
  id, period_label, role_title, organization, is_current,
  description, icon_type, external_link, display_order, status
)
VALUES
  (
    '00000000-0000-4000-8000-000000000301',
    '2026 — Present',
    'Founder & Developer',
    'Crimpston',
    true,
    'Building digital products and delivering technology solutions for businesses. Working across product development, client relationships and business growth.',
    'briefcase',
    '#projects',
    1,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000302',
    '2025 — Present',
    'Product Development & Freelance',
    'Independent',
    true,
    'Designing and developing websites and web applications for real-world clients, focusing on practical solutions and user experience.',
    'code',
    '#projects',
    2,
    'published'
  ),
  (
    '00000000-0000-4000-8000-000000000303',
    '2024 — Present',
    'BE — Computer Science Engineering',
    'Engineering Student',
    true,
    'Pursuing Computer Science Engineering while developing skills in data structures, software engineering, product development and AI.',
    'education',
    '#about',
    3,
    'published'
  )
ON CONFLICT (id) DO NOTHING;

-- 7. Now Content
INSERT INTO public.now_content (
  id, eyebrow, heading_prefix, heading_highlight, heading_suffix, subtitle,
  main_focus_badge, main_focus_title, main_focus_description,
  main_focus_logo_url, main_focus_tags, main_focus_link,
  secondary_section_label, status
)
VALUES (
  '00000000-0000-4000-8000-000000000004',
  'NOW',
  'What I''m',
  'Working On',
  'Now.',
  'Current focus, ongoing builds and what I''m learning right now.',
  'Main Focus',
  'Crimpston',
  'Building Crimpston into a sustainable digital product and service business, with a focus on clients, products and revenue growth.',
  '/assets/brand/crimpston-logo.png',
  ARRAY['Product', 'Business', 'Growth'],
  '#projects',
  'ALSO WORKING ON',
  'published'
)
ON CONFLICT (id) DO NOTHING;

-- 8. Now Activities
INSERT INTO public.now_activities (id, title, description, icon_name, activity_status, display_order, status)
VALUES
  ('00000000-0000-4000-8000-000000000401', 'DSA & Problem Solving', 'Daily practice, patterns and consistency.', 'Code2', 'Ongoing', 1, 'published'),
  ('00000000-0000-4000-8000-000000000402', 'AI / ML Learning', 'Building projects and improving my fundamentals.', 'Brain', 'Ongoing', 2, 'published'),
  ('00000000-0000-4000-8000-000000000403', 'Product & Business', 'Learning product, sales and business execution.', 'BookOpen', 'Ongoing', 3, 'published')
ON CONFLICT (id) DO NOTHING;

-- 9. Now Secondary Cards (Also Working On)
INSERT INTO public.now_cards (id, title, description, icon_name, is_visible, display_order, status)
VALUES
  ('00000000-0000-4000-8000-000000000501', 'Client Projects', 'Delivering and maintaining products for real clients.', 'Laptop', true, 1, 'published'),
  ('00000000-0000-4000-8000-000000000502', 'Product Experiments', 'Trying new ideas and building small products.', 'Box', true, 2, 'published'),
  ('00000000-0000-4000-8000-000000000503', 'Learning & Upskilling', 'System Design, AI and advanced development.', 'GraduationCap', true, 3, 'published'),
  ('00000000-0000-4000-8000-000000000504', 'Health & Discipline', 'Gym, reading and building long-term habits.', 'Dumbbell', true, 4, 'published')
ON CONFLICT (id) DO NOTHING;

-- 10. Contact Content
INSERT INTO public.contact_content (
  id, eyebrow, heading_prefix, heading_highlight, description,
  card1_title, card1_description,
  card2_title, card2_description,
  form_heading, submit_button_label, status
)
VALUES (
  '00000000-0000-4000-8000-000000000005',
  '/ CONTACT',
  'Let''s Build Something',
  'Together.',
  'Have an idea, project or business requirement? I''d love to hear from you.',
  'Build Products',
  'From idea to launch',
  'Collaborate',
  'Projects, clients or ideas',
  'Send a Message',
  'Send Message',
  'published'
)
ON CONFLICT (id) DO NOTHING;
