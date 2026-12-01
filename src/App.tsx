import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { FloatingBookButton } from './components/FloatingBookButton';
import { Footer } from './components/Footer';
import { HomeView } from './components/HomeView';
import { FacultyModal, SyllabusModal } from './components/Modals';
import { EASE_OUT_EXPO } from './components/MotionPrimitives';
import { api, defaultContent, type ContentResponse } from './data/content';
import { publicPages, siteOrigin, socialImage } from './data/siteSeo';
import { Navbar } from './components/Navbar';
import {
  PROGRAMS,
  type FacultyMember,
  type PageView,
  type ProgramItem,
} from './data/academyData';

const AboutView = lazy(() => import('./components/AboutView').then((m) => ({ default: m.AboutView })));
const ContactView = lazy(() => import('./components/ContactView').then((m) => ({ default: m.ContactView })));
const AdminPanel = lazy(() => import('./components/AdminPanel').then((m) => ({ default: m.AdminPanel })));

function pageFromPath(pathname: string): PageView {
  if (/^\/about\/?$/.test(pathname)) return 'about';
  if (/^\/contact\/?$/.test(pathname)) return 'contact';
  return 'home';
}

export default function App() {
  const [content, setContent] = useState(defaultContent);
  const [contentLoaded, setContentLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState(/^\/admin\/?$/.test(window.location.pathname));
  const [activePage, setActivePage] = useState<PageView>(() => pageFromPath(window.location.pathname));
  useEffect(() => {
    const { title, description, path } = publicPages[activePage];
    document.title = isAdmin ? 'Academy Admin | Akshar Academy' : title;
    for (const [attribute, key, value] of [
      ['name', 'description', isAdmin ? 'Academy administration.' : description],
      ['name', 'robots', isAdmin ? 'noindex' : ''],
      ['property', 'og:title', isAdmin ? '' : title],
      ['property', 'og:description', isAdmin ? '' : description],
      ['property', 'og:url', isAdmin ? '' : siteOrigin + path],
      ['property', 'og:type', isAdmin ? '' : 'website'],
      ['property', 'og:image', isAdmin ? '' : socialImage],
      ['name', 'twitter:card', isAdmin ? '' : 'summary_large_image'],
    ]) {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!value) {
        existing?.remove();
        continue;
      }
      const meta = existing ?? document.createElement('meta');
      meta.setAttribute(attribute, key);
      meta.content = value;
      if (!existing) document.head.append(meta);
    }
    const existing = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (isAdmin) existing?.remove();
    else {
      const canonical = existing ?? document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = siteOrigin + path;
      if (!existing) document.head.append(canonical);
    }
  }, [activePage, isAdmin]);
  useEffect(() => {
    const updateRoute = () => {
      setIsAdmin(/^\/admin\/?$/.test(window.location.pathname));
      setActivePage(pageFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', updateRoute);
    return () => window.removeEventListener('popstate', updateRoute);
  }, []);
  useEffect(() => {
    let mounted = true;
    const refresh = () => {void api<ContentResponse>('content').then(data => {if (mounted) setContent(data.content);}).catch(() => {}).finally(() => {if (mounted) setContentLoaded(true);});};
    refresh();
    const interval = window.setInterval(refresh, 60000);
    window.addEventListener('focus', refresh);
    return () => {mounted = false; window.clearInterval(interval); window.removeEventListener('focus', refresh);};
  }, []);
  const pendingSection = useRef<string | null>(window.location.hash.slice(1) || null);
  const [homeElement, setHomeElement] = useState<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<ProgramItem | null>(
    null
  );
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(
    null
  );
  const [enquiryPrefill, setEnquiryPrefill] = useState<{
    cls?: string;
    note?: string;
  }>({});

  const navigatePage = useCallback((page: PageView) => {
    const targetPath = page === 'home' ? '/' : `/${page}`;
    if (window.location.pathname !== targetPath || window.location.hash) window.history.pushState({}, '', targetPath);
    setIsAdmin(false);
    pendingSection.current = null;
    setActivePage(page);
    if (page !== 'home') {
      setActiveSection(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateSection = useCallback((sectionId: string) => {
    const targetPath = `/#${sectionId}`;
    if (window.location.pathname + window.location.hash !== targetPath) window.history.pushState({}, '', targetPath);
    setIsAdmin(false);
    setActivePage('home');
    setActiveSection(sectionId);
    pendingSection.current = sectionId;
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleBookDemo = useCallback(
    (prefillClass?: string, prefillNote?: string) => {
      if (window.location.pathname !== '/contact') window.history.pushState({}, '', '/contact');
      setIsAdmin(false);
      pendingSection.current = null;
      setEnquiryPrefill({ cls: prefillClass, note: prefillNote });
      setActivePage('contact');
      setActiveSection(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleSelectProgramFromFooter = useCallback((programId: string) => {
    const found = PROGRAMS.find((p) => p.id === programId);
    if (found) {
      setSelectedProgram(found);
    }
  }, []);

  // Track visible section on Home view for smooth gliding top-bar underline
  useEffect(() => {
    if (isAdmin || activePage !== 'home' || !homeElement) return;
    if (pendingSection.current) {
      document.getElementById(pendingSection.current)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pendingSection.current = null;
    }
    const sectionIds = ['programs', 'learning-lab', 'faculties', 'results'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [activePage, homeElement, isAdmin]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-brand-canvas text-brand-ink">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand-indigo focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-white"
        >
          Skip to main content
        </a>
        <Navbar
          activePage={activePage}
          activeSection={activeSection}
          onNavigatePage={navigatePage}
          onNavigateSection={navigateSection}
          onBookDemo={() => handleBookDemo()}
        />

        {!isAdmin && contentLoaded && content.announcement.enabled && <aside aria-label="Announcement" className="bg-brand-indigo text-white px-6 py-3 text-center text-sm font-medium break-words">{content.announcement.text}</aside>}
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<p role="status" className="p-8 text-center text-slate-600">Loading…</p>}>
            {isAdmin ? <AdminPanel onPublished={setContent} /> : <>
          <AnimatePresence mode="wait" initial={false}>
            {activePage === 'home' && (
              <motion.div
                key="page-home"
                ref={setHomeElement}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              >
                <HomeView
                  onViewFounder={() => navigatePage('about')}
                  content={content}
                  onOpenSyllabus={setSelectedProgram}
                  onOpenFaculty={setSelectedFaculty}
                  onBookDemo={handleBookDemo}
                  onNavigateSection={navigateSection}
                />
              </motion.div>
            )}

            {activePage === 'about' && (
              <motion.div
                key="page-about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              >
                <AboutView
                  onBookDemo={() => handleBookDemo()}
                  onNavigateSection={navigateSection}
                />
              </motion.div>
            )}

            {activePage === 'contact' && (
              <motion.div
                key="page-contact"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              >
                <ContactView
                  prefillClass={enquiryPrefill.cls}
                  prefillNote={enquiryPrefill.note}
                />
              </motion.div>
            )}
          </AnimatePresence>
          </>}
          </Suspense>
        </main>

        <Footer
          onNavigatePage={navigatePage}
          onNavigateSection={navigateSection}
          onSelectProgram={handleSelectProgramFromFooter}
        />

        <SyllabusModal
          program={selectedProgram}
          onClose={() => setSelectedProgram(null)}
          onBookProgram={(defaultClass, note) =>
            handleBookDemo(defaultClass, note)
          }
        />

        <FacultyModal
          faculty={selectedFaculty}
          onClose={() => setSelectedFaculty(null)}
          onBookWithFaculty={(faculty) =>
            handleBookDemo(
              faculty.defaultEnquiryClass,
              `Requesting a demo class / counselling with ${faculty.name} (${faculty.deptLabel}).`
            )
          }
        />

        <FloatingBookButton
          activePage={activePage}
          hidden={isAdmin || activeSection === 'learning-lab' || Boolean(selectedProgram || selectedFaculty)}
          onBookNow={() => handleBookDemo()}
        />
      </div>
    </MotionConfig>
  );
}
