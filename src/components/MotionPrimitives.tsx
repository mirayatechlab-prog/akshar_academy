import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
} from 'motion/react';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function ScrollReveal({
  children,
  className = '',
  delay = 0,
  y = 18,
}: ScrollRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-brand-indigo via-brand-red to-brand-indigo pointer-events-none"
    />
  );
}

interface AnimatedMetricValueProps {
  value: string;
  className?: string;
}

/**
 * Smoothly animates numeric values (e.g. "98.0%", "12+ Yrs", "18 Max") when
 * entering viewport while keeping non-simple ranges ("6–12") crisp and immediate.
 */
export function AnimatedMetricValue({
  value,
  className = '',
}: AnimatedMetricValueProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });

  // Match leading single number with optional decimal (not ranges like "6–12")
  const match = value.match(/^(\d+(?:\.\d+)?)([^–-].*)$/);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView || !match) return;

    const target = parseFloat(match[1]);
    const decimals = match[1].includes('.') ? match[1].split('.')[1].length : 0;
    const suffix = match[2] || '';
    const durationMs = 700;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const current = target * eased;
      setDisplay(`${current.toFixed(decimals)}${suffix}`);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, value]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
