import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { WHATSAPP_CONTACT_URL, type PageView } from '../data/academyData';
import { followInternalLink } from '../lib/followInternalLink';
import { BrandLogo } from './BrandLogo';
import { EASE_OUT_EXPO, ScrollProgressBar } from './MotionPrimitives';

interface NavbarProps {
  activePage: PageView;
  activeSection: string | null;
  onNavigatePage: (page: PageView) => void;
  onNavigateSection: (sectionId: string) => void;
  onBookDemo: () => void;
}

export function Navbar({
  activePage,
  activeSection,
  onNavigatePage,
  onNavigateSection,
  onBookDemo,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSectionClick = (sectionId: string) => {
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const handlePageClick = (page: PageView) => {
    setMobileOpen(false);
    onNavigatePage(page);
  };

  const handleDemoClick = () => {
    setMobileOpen(false);
    onBookDemo();
  };

  const navItems: Array<{
    id: string;
    label: string;
    href: string;
    isActive: boolean;
    onClick: () => void;
  }> = [
    {
      id: 'programs',
      href: '/#programs',
      label: 'Programs',
      isActive: activePage === 'home' && activeSection === 'programs',
      onClick: () => handleSectionClick('programs'),
    },
    {
      id: 'learning-lab',
      href: '/#learning-lab',
      label: 'Learning Lab',
      isActive: activePage === 'home' && activeSection === 'learning-lab',
      onClick: () => handleSectionClick('learning-lab'),
    },
    {
      id: 'faculties',
      href: '/#faculties',
      label: 'Faculties',
      isActive: activePage === 'home' && activeSection === 'faculties',
      onClick: () => handleSectionClick('faculties'),
    },
    {
      id: 'results',
      href: '/#results',
      label: 'Results',
      isActive: activePage === 'home' && activeSection === 'results',
      onClick: () => handleSectionClick('results'),
    },
    {
      id: 'about',
      href: '/about',
      label: 'About',
      isActive: activePage === 'about',
      onClick: () => handlePageClick('about'),
    },
    {
      id: 'contact',
      href: '/contact',
      label: 'Contact',
      isActive: activePage === 'contact',
      onClick: () => handlePageClick('contact'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 h-[72px] bg-white/90 backdrop-blur-md border-b border-brand-border/90">
      <div className="max-w-7xl mx-auto h-full px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Official Akshar Academy Brand Logo */}
        <motion.a
          href="/"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={{ duration: 0.15 }}
          onClick={event => followInternalLink(event, () => handlePageClick('home'))}
          aria-label="Akshar Academy Home"
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo rounded-md"
        >
          <BrandLogo size="md" />
        </motion.a>

        {/* Zone 2: Primary Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-5"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={event => followInternalLink(event, item.onClick)}
              className={`relative h-[72px] inline-flex items-center text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo rounded-sm ${
                item.isActive
                  ? 'text-brand-indigo font-semibold'
                  : 'text-slate-600 hover:text-brand-ink'
              }`}
            >
              {item.label}
              {item.isActive && (
                <motion.span
                  layoutId="nav-active-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[2px] bg-brand-red"
                />
              )}
            </a>
          ))}
        </nav>

        {/* Zone 3: Demo Booking, WhatsApp, and Mobile Menu */}
        <div className="flex items-center gap-3 shrink-0">
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={handleDemoClick}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-lg shadow-sm shadow-brand-red/20 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-2"
          >
            Book Free Demo
          </motion.button>

          <a
            href={WHATSAPP_CONTACT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat on WhatsApp (opens in a new tab)"
            title="Chat on WhatsApp"
            className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-green-700 text-white hover:bg-green-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 focus-visible:ring-offset-2"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6" aria-hidden="true">
              <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.47 0 .11 5.36.1 11.95c0 2.1.55 4.16 1.6 5.98L0 24l6.23-1.63a11.97 11.97 0 0 0 5.82 1.48h.01C18.65 23.85 24 18.49 24 11.9c0-3.19-1.24-6.18-3.48-8.42ZM12.06 21.83a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.7.97.99-3.61-.24-.37a9.9 9.9 0 0 1-1.52-5.28c0-5.48 4.46-9.94 9.95-9.94a9.87 9.87 0 0 1 7.03 2.92 9.87 9.87 0 0 1 2.91 7.03c0 5.48-4.46 9.87-10.02 9.87Zm5.45-7.44c-.3-.15-1.77-.87-2.04-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.18-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z" />
            </svg>
          </a>

          <button
            type="button"
            aria-label={
              mobileOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-brand-ink hover:bg-brand-indigo-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Tactile Reading Progress Hairline */}
      <ScrollProgressBar />

      {/* Animated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="lg:hidden bg-white border-b border-brand-border px-6 py-4 shadow-xl"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={event => followInternalLink(event, item.onClick)}
                  className={`w-full text-left px-3 py-3 text-sm font-medium rounded-lg transition-colors ${
                    item.isActive
                      ? 'bg-brand-indigo-soft text-brand-indigo font-semibold'
                      : 'text-slate-600 hover:bg-brand-canvas hover:text-brand-ink'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={handleDemoClick}
                className="mt-3 w-full py-3 px-4 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-lg transition-colors"
              >
                Book Free Demo
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
