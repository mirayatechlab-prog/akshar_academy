import { motion } from 'motion/react';

export type MotifPreset =
  | 'hero'
  | 'bento'
  | 'faculties'
  | 'results'
  | 'toppers'
  | 'campus'
  | 'about'
  | 'contact';

interface MotifItem {
  text: string;
  kind: 'math' | 'english' | 'gujarati' | 'hindi';
  /** Positioning classes (percentage-based along section canvas) */
  pos: string;
  size: string;
  rotate: number;
  tone: 'indigo' | 'red';
  driftY: number;
  duration: number;
  delay: number;
}

const PRESETS: Record<MotifPreset, MotifItem[]> = {
  hero: [
    {
      text: 'a² + b² = c²',
      kind: 'math',
      pos: 'top-[8%] left-[3%]',
      size: 'text-lg sm:text-xl',
      rotate: -8,
      tone: 'indigo',
      driftY: 8,
      duration: 8.5,
      delay: 0,
    },
    {
      text: 'અ',
      kind: 'gujarati',
      pos: 'top-[12%] right-[4%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 10,
      tone: 'red',
      driftY: -9,
      duration: 9.2,
      delay: 0.4,
    },
    {
      text: 'अ',
      kind: 'hindi',
      pos: 'bottom-[24%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -12,
      tone: 'red',
      driftY: 7,
      duration: 10,
      delay: 0.8,
    },
    {
      text: '∫ f(x) dx',
      kind: 'math',
      pos: 'top-[46%] left-[44%]',
      size: 'text-xl sm:text-2xl',
      rotate: 6,
      tone: 'indigo',
      driftY: -7,
      duration: 9.5,
      delay: 0.2,
    },
    {
      text: 'A',
      kind: 'english',
      pos: 'top-[6%] left-[47%]',
      size: 'text-3xl sm:text-4xl',
      rotate: -6,
      tone: 'indigo',
      driftY: 6,
      duration: 8,
      delay: 0.6,
    },
    {
      text: 'જ્ઞ',
      kind: 'gujarati',
      pos: 'bottom-[16%] right-[4%]',
      size: 'text-3xl sm:text-4xl',
      rotate: -8,
      tone: 'indigo',
      driftY: -8,
      duration: 9.8,
      delay: 1.0,
    },
    {
      text: 'sin²θ + cos²θ = 1',
      kind: 'math',
      pos: 'bottom-[6%] left-[28%]',
      size: 'text-sm sm:text-base',
      rotate: 3,
      tone: 'indigo',
      driftY: 5,
      duration: 10.5,
      delay: 0.3,
    },
    {
      text: 'क',
      kind: 'hindi',
      pos: 'top-[58%] right-[2%]',
      size: 'text-3xl sm:text-4xl',
      rotate: 11,
      tone: 'red',
      driftY: 8,
      duration: 8.8,
      delay: 0.7,
    },
  ],
  bento: [
    {
      text: 'Δ = b² − 4ac',
      kind: 'math',
      pos: 'top-[4%] right-[4%]',
      size: 'text-lg sm:text-xl',
      rotate: -7,
      tone: 'indigo',
      driftY: 7,
      duration: 9,
      delay: 0,
    },
    {
      text: 'અક્ષર',
      kind: 'gujarati',
      pos: 'top-[18%] left-[2%]',
      size: 'text-2xl sm:text-3xl',
      rotate: -10,
      tone: 'red',
      driftY: -8,
      duration: 10,
      delay: 0.5,
    },
    {
      text: 'अक्षर',
      kind: 'hindi',
      pos: 'top-[46%] right-[2%]',
      size: 'text-2xl sm:text-3xl',
      rotate: 9,
      tone: 'red',
      driftY: 8,
      duration: 9.4,
      delay: 0.3,
    },
    {
      text: '∑ n(n+1)/2',
      kind: 'math',
      pos: 'top-[54%] left-[2%]',
      size: 'text-base sm:text-lg',
      rotate: 6,
      tone: 'indigo',
      driftY: -6,
      duration: 8.8,
      delay: 0.8,
    },
    {
      text: 'Abc',
      kind: 'english',
      pos: 'bottom-[24%] right-[3%]',
      size: 'text-3xl sm:text-4xl',
      rotate: -8,
      tone: 'indigo',
      driftY: 7,
      duration: 9.6,
      delay: 0.2,
    },
    {
      text: 'ક',
      kind: 'gujarati',
      pos: 'bottom-[10%] left-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 12,
      tone: 'indigo',
      driftY: -7,
      duration: 10.2,
      delay: 0.6,
    },
    {
      text: 'E = mc²',
      kind: 'math',
      pos: 'bottom-[4%] left-[44%]',
      size: 'text-lg sm:text-xl',
      rotate: -5,
      tone: 'red',
      driftY: 6,
      duration: 8.6,
      delay: 0.4,
    },
    {
      text: 'विद्या',
      kind: 'hindi',
      pos: 'top-[33%] left-[46%]',
      size: 'text-xl sm:text-2xl',
      rotate: 5,
      tone: 'indigo',
      driftY: -6,
      duration: 9.8,
      delay: 0.9,
    },
  ],
  faculties: [
    {
      text: 'y = mx + c',
      kind: 'math',
      pos: 'top-[8%] left-[3%]',
      size: 'text-base sm:text-lg',
      rotate: -9,
      tone: 'indigo',
      driftY: 7,
      duration: 9.2,
      delay: 0,
    },
    {
      text: 'જ્ઞ',
      kind: 'gujarati',
      pos: 'top-[10%] right-[4%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 11,
      tone: 'red',
      driftY: -8,
      duration: 10,
      delay: 0.4,
    },
    {
      text: 'Q',
      kind: 'english',
      pos: 'bottom-[14%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -12,
      tone: 'indigo',
      driftY: 8,
      duration: 8.8,
      delay: 0.7,
    },
    {
      text: 'ज्ञ',
      kind: 'hindi',
      pos: 'bottom-[10%] right-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -9,
      tone: 'red',
      driftY: -7,
      duration: 9.5,
      delay: 0.3,
    },
    {
      text: 'F = ma',
      kind: 'math',
      pos: 'top-[48%] right-[2%]',
      size: 'text-lg sm:text-xl',
      rotate: 7,
      tone: 'indigo',
      driftY: 6,
      duration: 8.5,
      delay: 0.6,
    },
    {
      text: 'વિદ્યા',
      kind: 'gujarati',
      pos: 'bottom-[6%] left-[46%]',
      size: 'text-xl sm:text-2xl',
      rotate: 4,
      tone: 'indigo',
      driftY: -5,
      duration: 9.6,
      delay: 0.2,
    },
  ],
  results: [
    {
      text: 'π ≈ 3.14159',
      kind: 'math',
      pos: 'top-[9%] left-[3%]',
      size: 'text-base sm:text-lg',
      rotate: -7,
      tone: 'indigo',
      driftY: 7,
      duration: 9,
      delay: 0,
    },
    {
      text: 'अ',
      kind: 'hindi',
      pos: 'top-[12%] right-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 9,
      tone: 'red',
      driftY: -8,
      duration: 9.6,
      delay: 0.4,
    },
    {
      text: 'ખ',
      kind: 'gujarati',
      pos: 'bottom-[14%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -10,
      tone: 'red',
      driftY: 7,
      duration: 10,
      delay: 0.6,
    },
    {
      text: 'lim x→∞',
      kind: 'math',
      pos: 'bottom-[10%] right-[4%]',
      size: 'text-lg sm:text-xl',
      rotate: 8,
      tone: 'indigo',
      driftY: -7,
      duration: 8.8,
      delay: 0.3,
    },
    {
      text: 'B',
      kind: 'english',
      pos: 'top-[48%] left-[46%]',
      size: 'text-3xl sm:text-4xl',
      rotate: 6,
      tone: 'indigo',
      driftY: 6,
      duration: 9.2,
      delay: 0.8,
    },
    {
      text: '√(x² + y²)',
      kind: 'math',
      pos: 'top-[6%] left-[44%]',
      size: 'text-sm sm:text-base',
      rotate: -4,
      tone: 'indigo',
      driftY: -5,
      duration: 10.2,
      delay: 0.5,
    },
  ],
  toppers: [
    {
      text: 'log(ab) = log a + log b',
      kind: 'math',
      pos: 'top-[5%] right-[4%]',
      size: 'text-sm sm:text-base',
      rotate: -5,
      tone: 'indigo',
      driftY: 6,
      duration: 9.4,
      delay: 0,
    },
    {
      text: 'આ',
      kind: 'gujarati',
      pos: 'top-[14%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -11,
      tone: 'red',
      driftY: -8,
      duration: 9.8,
      delay: 0.4,
    },
    {
      text: 'क',
      kind: 'hindi',
      pos: 'top-[50%] right-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 10,
      tone: 'red',
      driftY: 7,
      duration: 9,
      delay: 0.6,
    },
    {
      text: 'A · Z',
      kind: 'english',
      pos: 'bottom-[12%] left-[3%]',
      size: 'text-2xl sm:text-3xl',
      rotate: 8,
      tone: 'indigo',
      driftY: -7,
      duration: 9.2,
      delay: 0.2,
    },
    {
      text: 'd/dx (xⁿ) = nxⁿ⁻¹',
      kind: 'math',
      pos: 'bottom-[6%] right-[4%]',
      size: 'text-sm sm:text-base',
      rotate: -6,
      tone: 'indigo',
      driftY: 6,
      duration: 10.2,
      delay: 0.5,
    },
    {
      text: 'ગ',
      kind: 'gujarati',
      pos: 'top-[46%] left-[3%]',
      size: 'text-3xl sm:text-4xl',
      rotate: 9,
      tone: 'indigo',
      driftY: -6,
      duration: 8.6,
      delay: 0.7,
    },
  ],
  campus: [
    {
      text: '(a + b)² = a² + 2ab + b²',
      kind: 'math',
      pos: 'top-[6%] left-[3%]',
      size: 'text-sm sm:text-base',
      rotate: -5,
      tone: 'indigo',
      driftY: 6,
      duration: 9.6,
      delay: 0,
    },
    {
      text: 'અ',
      kind: 'gujarati',
      pos: 'top-[8%] right-[4%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 12,
      tone: 'red',
      driftY: -8,
      duration: 9,
      delay: 0.3,
    },
    {
      text: 'स',
      kind: 'hindi',
      pos: 'bottom-[38%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -10,
      tone: 'red',
      driftY: 7,
      duration: 9.8,
      delay: 0.6,
    },
    {
      text: 'Eng',
      kind: 'english',
      pos: 'bottom-[40%] right-[3%]',
      size: 'text-2xl sm:text-3xl',
      rotate: -8,
      tone: 'indigo',
      driftY: -7,
      duration: 8.8,
      delay: 0.4,
    },
    {
      text: 'θ · π · ∑',
      kind: 'math',
      pos: 'bottom-[4%] left-[44%]',
      size: 'text-base sm:text-lg',
      rotate: 4,
      tone: 'indigo',
      driftY: 5,
      duration: 10,
      delay: 0.8,
    },
  ],
  about: [
    {
      text: 'अक्षर',
      kind: 'hindi',
      pos: 'top-[10%] right-[5%]',
      size: 'text-3xl sm:text-4xl',
      rotate: 8,
      tone: 'red',
      driftY: -8,
      duration: 9.4,
      delay: 0,
    },
    {
      text: 'અ',
      kind: 'gujarati',
      pos: 'bottom-[12%] left-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -10,
      tone: 'indigo',
      driftY: 7,
      duration: 9.8,
      delay: 0.4,
    },
    {
      text: '∫ eˣ dx = eˣ + C',
      kind: 'math',
      pos: 'top-[12%] left-[4%]',
      size: 'text-base sm:text-lg',
      rotate: -6,
      tone: 'indigo',
      driftY: 6,
      duration: 9,
      delay: 0.2,
    },
    {
      text: 'A · B · C',
      kind: 'english',
      pos: 'bottom-[14%] right-[4%]',
      size: 'text-xl sm:text-2xl',
      rotate: -7,
      tone: 'red',
      driftY: -6,
      duration: 8.8,
      delay: 0.6,
    },
    {
      text: 'જ્ઞ',
      kind: 'gujarati',
      pos: 'top-[48%] right-[2%]',
      size: 'text-3xl sm:text-4xl',
      rotate: 11,
      tone: 'indigo',
      driftY: 7,
      duration: 10.2,
      delay: 0.5,
    },
  ],
  contact: [
    {
      text: 'a² + b² = c²',
      kind: 'math',
      pos: 'top-[8%] right-[4%]',
      size: 'text-base sm:text-lg',
      rotate: -7,
      tone: 'indigo',
      driftY: 7,
      duration: 9.2,
      delay: 0,
    },
    {
      text: 'ક',
      kind: 'gujarati',
      pos: 'top-[14%] left-[2%]',
      size: 'text-4xl sm:text-5xl',
      rotate: -9,
      tone: 'red',
      driftY: -7,
      duration: 9.8,
      delay: 0.3,
    },
    {
      text: 'अ',
      kind: 'hindi',
      pos: 'bottom-[14%] right-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 10,
      tone: 'red',
      driftY: 8,
      duration: 9.4,
      delay: 0.6,
    },
    {
      text: 'A',
      kind: 'english',
      pos: 'bottom-[10%] left-[3%]',
      size: 'text-4xl sm:text-5xl',
      rotate: 8,
      tone: 'indigo',
      driftY: -6,
      duration: 8.8,
      delay: 0.4,
    },
    {
      text: '∑ xᵢ / n',
      kind: 'math',
      pos: 'top-[52%] left-[2%]',
      size: 'text-base sm:text-lg',
      rotate: 6,
      tone: 'indigo',
      driftY: 6,
      duration: 10,
      delay: 0.7,
    },
  ],
};

function getFontClass(kind: MotifItem['kind']): string {
  switch (kind) {
    case 'math':
      return 'font-mono font-medium tracking-tight';
    case 'english':
      return 'font-display font-bold tracking-tight';
    case 'gujarati':
      return 'font-medium [font-family:"Noto_Sans_Gujarati",sans-serif]';
    case 'hindi':
      return 'font-medium [font-family:"Noto_Sans_Devanagari",sans-serif]';
  }
}

interface AcademicBgMotifsProps {
  preset: MotifPreset;
  variant?: 'light' | 'dark';
}

export function AcademicBgMotifs({
  preset,
  variant = 'light',
}: AcademicBgMotifsProps) {
  const items = PRESETS[preset];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
    >
      {items.map((item, idx) => {
        const colorClass =
          variant === 'dark'
            ? item.tone === 'red'
              ? 'text-[#FF8A84]/[0.13]'
              : 'text-[#D6C7FF]/[0.11]'
            : item.tone === 'red'
              ? 'text-brand-red/[0.08]'
              : 'text-brand-indigo/[0.085]';

        return (
          <motion.span
            key={`${preset}-${idx}-${item.text}`}
            initial={{ y: 0, rotate: item.rotate }}
            animate={{
              y: [0, item.driftY, 0],
              rotate: [item.rotate, item.rotate + 2, item.rotate],
            }}
            transition={{
              duration: item.duration,
              delay: item.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className={`absolute whitespace-nowrap leading-none ${item.pos} ${item.size} ${getFontClass(item.kind)} ${colorClass}`}
          >
            {item.text}
          </motion.span>
        );
      })}
    </div>
  );
}
