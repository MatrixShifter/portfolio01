import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Projects } from './pages/Projects';
import { Experience } from './pages/Experience';
import { Now } from './pages/Now';
import { Contact } from './pages/Contact';
import { NotFound } from './pages/NotFound';
import { ErrorBoundary } from './components/states/ErrorBoundary';
import { SplashScreen } from './components/states/SplashScreen';
import { LoadingIndicator } from './components/states/Skeleton';
import { CmsDataProvider, useCmsData } from './contexts/CmsDataContext';

const AdminApp = lazy(() => import('./admin/AdminApp'));

const SECTION_IDS = ['home', 'about', 'projects', 'experience', 'now', 'contact'];
const SPLASH_SEEN_KEY = 'portfolio_intro_seen';

function isRootPath(pathname: string): boolean {
  return pathname === '/' || pathname === '';
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

function AppContent() {
  const { refreshCms } = useCmsData();
  const [activeSection, setActiveSection] = useState<string>('home');
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (!isRootPath(window.location.pathname)) return false;
    try {
      return window.sessionStorage.getItem(SPLASH_SEEN_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const handleSplashComplete = useCallback(() => {
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [showSplash]);

  useEffect(() => {
    const syncRouteAndScroll = (behavior: ScrollBehavior) => {
      setPathname(window.location.pathname);
      if (!isRootPath(window.location.pathname)) return;

      const hash = window.location.hash.replace('#', '');
      if (hash && SECTION_IDS.includes(hash)) {
        setActiveSection(hash);
        requestAnimationFrame(() => {
          const target = document.getElementById(hash);
          if (target) {
            target.scrollIntoView({ behavior, block: 'start' });
          }
        });
      } else if (!hash) {
        setActiveSection('home');
      }
    };

    syncRouteAndScroll('auto');

    const handlePopState = () => syncRouteAndScroll('smooth');
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);

    if (!isRootPath(window.location.pathname)) {
      return () => {
        window.removeEventListener('popstate', handlePopState);
        window.removeEventListener('hashchange', handlePopState);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-35% 0px -45% 0px',
        threshold: 0,
      },
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, [pathname]);

  const handleBackHome = () => {
    refreshCms(true);
    window.history.pushState(null, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const isAdmin = isAdminPath(pathname);
  const isNotFound = !isRootPath(pathname) && !isAdmin;

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <SplashScreen visible={showSplash} onComplete={handleSplashComplete} />
        <div className="flex min-h-screen flex-col bg-black text-white">
          {isAdmin ? (
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#09090b]">
                  <LoadingIndicator label="Loading Admin CMS" />
                </div>
              }
            >
              <AdminApp onExitAdmin={handleBackHome} />
            </Suspense>
          ) : isNotFound ? (
            <main className="flex-1">
              <NotFound onBackHome={handleBackHome} />
            </main>
          ) : (
            <>
              <Navbar activeSection={activeSection} />
              <main className="flex-1">
                <Home activeSection={activeSection} introActive={showSplash} />
                <About />
                <Projects />
                <Experience />
                <Now />
                <Contact />
              </main>
              <Footer />
            </>
          )}
        </div>
      </ErrorBoundary>
    </MotionConfig>
  );
}

export function App() {
  return (
    <CmsDataProvider>
      <AppContent />
    </CmsDataProvider>
  );
}

export default App;
