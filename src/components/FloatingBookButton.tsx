import { useEffect, useState } from 'react';
import { ArrowRight, CalendarCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PageView } from '../data/academyData';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface FloatingBookButtonProps {
  activePage: PageView;
  hidden?: boolean;
  onBookNow: () => void;
}

export function FloatingBookButton({
  activePage,
  hidden = false,
  onBookNow,
}: FloatingBookButtonProps) {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (activePage === 'contact') {
      setPastHero(false);
      return;
    }

    const checkScroll = () => {
      const footerEl = document.querySelector('footer');
      const footerVisible = footerEl ? footerEl.getBoundingClientRect().top < window.innerHeight - 20 : false;
      if (footerVisible) {
        setPastHero(false);
        return;
      }
      const heroEl = document.getElementById('hero');
      if (heroEl) {
        const rect = heroEl.getBoundingClientRect();
        // Appear once the bottom of the hero scrolls above the sticky navbar
        setPastHero(rect.bottom <= 80);
      } else {
        // Fallback for non-home views (e.g. About header)
        setPastHero(window.scrollY > 360);
      }
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    window.addEventListener('resize', checkScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', checkScroll);
      window.removeEventListener('resize', checkScroll);
    };
  }, [activePage]);

  const isVisible = pastHero && !hidden && activePage !== 'contact';

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.94 }}
          transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
          className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40"
        >
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.15 }}
            onClick={onBookNow}
            aria-label="Book Now — Schedule a free demo class"
            className="group inline-flex items-center gap-2.5 min-h-[44px] px-5 py-3 text-sm font-semibold text-white bg-brand-red hover:bg-brand-red-dark rounded-xl border border-white/15 shadow-xl shadow-brand-ink/25 transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-indigo focus-visible:ring-offset-2"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Book Now</span>
            <ArrowRight
              className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
