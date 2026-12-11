import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Home,
  User,
  FolderKanban,
  Briefcase,
  Sparkles,
  Mail,
  Image,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Clock,
  FileEdit,
  Layers,
} from 'lucide-react';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { supabase } from '../lib/supabase';
import { HomeEditor } from './editors/HomeEditor';
import { AboutEditor } from './editors/AboutEditor';
import { ProjectsEditor } from './editors/ProjectsEditor';
import { ExperienceEditor } from './editors/ExperienceEditor';
import { NowEditor } from './editors/NowEditor';
import { ContactEditor } from './editors/ContactEditor';
import { MediaLibraryEditor } from './editors/MediaLibraryEditor';
import { SettingsEditor } from './editors/SettingsEditor';

export type AdminSectionKey =
  | 'dashboard'
  | 'home'
  | 'about'
  | 'projects'
  | 'experience'
  | 'now'
  | 'contact'
  | 'media'
  | 'settings';

interface SidebarItem {
  key: AdminSectionKey;
  label: string;
  icon: React.ReactNode;
}

const SIDEBAR_ITEMS: SidebarItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={17} /> },
  { key: 'home', label: 'Home', icon: <Home size={17} /> },
  { key: 'about', label: 'About', icon: <User size={17} /> },
  { key: 'projects', label: 'Projects', icon: <FolderKanban size={17} /> },
  { key: 'experience', label: 'Experience', icon: <Briefcase size={17} /> },
  { key: 'now', label: 'Now', icon: <Sparkles size={17} /> },
  { key: 'contact', label: 'Contact', icon: <Mail size={17} /> },
  { key: 'media', label: 'Media Library', icon: <Image size={17} /> },
  { key: 'settings', label: 'Website Settings', icon: <Settings size={17} /> },
];

const DRAFT_CONTENT_TABLES = [
  'home_content',
  'about_content',
  'about_cards',
  'projects',
  'experiences',
  'now_content',
  'now_activities',
  'now_cards',
  'contact_content',
] as const;

interface DashboardStats {
  publishedProjects: number | null;
  experienceCount: number | null;
  draftCount: number | null;
  lastUpdated: string | null;
  recentRevisions: {
    id: string;
    table_name: string;
    action: string;
    created_at: string;
  }[];
}

interface AdminDashboardShellProps {
  onExitAdmin: () => void;
}

export const AdminDashboardShell: React.FC<AdminDashboardShellProps> = ({
  onExitAdmin,
}) => {
  const { user, signOut } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<AdminSectionKey>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats>({
    publishedProjects: 0,
    experienceCount: 0,
    draftCount: 0,
    lastUpdated: null,
    recentRevisions: [],
  });
  const [loadingStats, setLoadingStats] = useState(true);

  useEffect(() => {
    if (!supabase || activeTab !== 'dashboard') return;
    let mounted = true;

    const loadOverview = async () => {
      const client = supabase;
      if (!client) return;
      setLoadingStats(true);

      try {
        const [projRes, expRes, revRes, ...draftResults] = await Promise.all([
          client
            .from('projects')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'published'),
          client
            .from('experiences')
            .select('id', { count: 'exact', head: true }),
          client
            .from('content_revisions')
            .select('id, table_name, action, created_at')
            .order('created_at', { ascending: false })
            .limit(6),
          ...DRAFT_CONTENT_TABLES.map((table) =>
            client
              .from(table)
              .select('id', { count: 'exact', head: true })
              .eq('status', 'draft'),
          ),
        ]);

        if (!mounted) return;
        const revisions = revRes.data ?? [];
        const hasDraftError = draftResults.some((res) => Boolean(res.error));
        const totalDrafts = hasDraftError
          ? null
          : draftResults.reduce((sum, res) => sum + (res.count ?? 0), 0);

        setStats({
          publishedProjects: projRes.error ? null : (projRes.count ?? 0),
          experienceCount: expRes.error ? null : (expRes.count ?? 0),
          draftCount: totalDrafts,
          lastUpdated: revisions[0]?.created_at ?? null,
          recentRevisions: revisions,
        });
      } catch {
        if (!mounted) return;
        setStats((prev) => ({
          ...prev,
          publishedProjects: null,
          experienceCount: null,
          draftCount: null,
        }));
      } finally {
        if (mounted) setLoadingStats(false);
      }
    };

    loadOverview();
    return () => {
      mounted = false;
    };
  }, [activeTab]);

  const currentTabMeta = SIDEBAR_ITEMS.find((i) => i.key === activeTab);

  return (
    <div className="flex min-h-screen bg-[#09090b] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-zinc-800 px-6">
          <span className="text-lg font-extrabold tracking-tighter text-white">
            V.
          </span>
          <span className="text-sm font-semibold tracking-tight text-zinc-200">
            Portfolio CMS
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Admin Navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 p-4">
          <p className="truncate text-xs text-zinc-500">{user?.email}</p>
          <button
            type="button"
            onClick={signOut}
            className="mt-2.5 flex w-full items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/80 px-5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle admin sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 text-zinc-300 lg:hidden"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h1 className="text-base font-semibold tracking-tight text-white">
              {currentTabMeta?.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              <span>View Website</span>
              <ExternalLink size={13} />
            </button>
          </div>
        </header>

        {/* Mobile Sidebar Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-zinc-800 bg-zinc-950 p-4 lg:hidden">
            <nav className="grid grid-cols-2 gap-1.5">
              {SIDEBAR_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                    activeTab === item.key
                      ? 'bg-zinc-800 text-white'
                      : 'text-zinc-400 hover:bg-zinc-900'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={signOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 py-2 text-xs font-medium text-zinc-300"
            >
              <LogOut size={14} />
              <span>Sign Out ({user?.email})</span>
            </button>
          </div>
        )}

        {/* Workspace Body */}
        <main className="flex-1 p-5 lg:p-8">
          {activeTab === 'dashboard' ? (
            <div className="space-y-6">
              {/* Overview Metrics */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">Published Projects</span>
                    <FolderKanban size={16} />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-white">
                    {loadingStats || stats.publishedProjects === null
                      ? '—'
                      : stats.publishedProjects}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">Experience Entries</span>
                    <Briefcase size={16} />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-white">
                    {loadingStats || stats.experienceCount === null
                      ? '—'
                      : stats.experienceCount}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">Draft Content</span>
                    <FileEdit size={16} />
                  </div>
                  <p className="mt-3 text-2xl font-bold text-white">
                    {loadingStats || stats.draftCount === null
                      ? '—'
                      : stats.draftCount}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span className="text-xs font-medium">Last Updated</span>
                    <Clock size={16} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-zinc-200">
                    {loadingStats
                      ? '—'
                      : stats.lastUpdated
                        ? new Date(stats.lastUpdated).toLocaleDateString()
                        : 'No revisions yet'}
                  </p>
                </div>
              </div>

              {/* Quick Actions & Recent Changes */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 lg:col-span-5">
                  <h2 className="text-sm font-semibold text-white">
                    Quick Actions
                  </h2>
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    {SIDEBAR_ITEMS.filter((i) => i.key !== 'dashboard').map(
                      (item) => (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setActiveTab(item.key)}
                          className="flex items-center gap-2.5 rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2.5 text-xs font-medium text-zinc-200 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
                        >
                          {item.icon}
                          <span>{item.label}</span>
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 lg:col-span-7">
                  <h2 className="text-sm font-semibold text-white">
                    Recent Content Changes
                  </h2>
                  {stats.recentRevisions.length === 0 ? (
                    <div className="mt-4 flex items-center gap-3 rounded-lg border border-zinc-800/80 bg-zinc-900/40 p-4 text-xs text-zinc-400">
                      <Layers size={16} />
                      <span>
                        No content revisions recorded yet. Changes saved in the
                        CMS editors will appear here.
                      </span>
                    </div>
                  ) : (
                    <ul className="mt-4 divide-y divide-zinc-800">
                      {stats.recentRevisions.map((rev) => (
                        <li
                          key={rev.id}
                          className="flex items-center justify-between py-2.5 text-xs"
                        >
                          <span className="font-medium text-zinc-200">
                            {rev.table_name} ·{' '}
                            <span className="uppercase text-zinc-400">
                              {rev.action}
                            </span>
                          </span>
                          <span className="text-zinc-500">
                            {new Date(rev.created_at).toLocaleString()}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          ) : activeTab === 'home' ? (
            <HomeEditor />
          ) : activeTab === 'about' ? (
            <AboutEditor />
          ) : activeTab === 'projects' ? (
            <ProjectsEditor />
          ) : activeTab === 'experience' ? (
            <ExperienceEditor />
          ) : activeTab === 'now' ? (
            <NowEditor />
          ) : activeTab === 'contact' ? (
            <ContactEditor />
          ) : activeTab === 'media' ? (
            <MediaLibraryEditor />
          ) : (
            <SettingsEditor />
          )}
        </main>
      </div>
    </div>
  );
};
