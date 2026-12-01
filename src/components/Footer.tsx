import { followInternalLink } from '../lib/followInternalLink';
import {Youtube, Facebook, Instagram} from 'lucide-react';
import { COURSE_OFFERINGS, WHATSAPP_CONTACT_URL, type PageView } from '../data/academyData';
import { AcademicBgMotifs } from './AcademicBgMotifs';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onNavigatePage: (page: PageView) => void;
  onNavigateSection: (sectionId: string) => void;
  onSelectProgram: (programId: string) => void;
}

export function Footer({
  onNavigatePage,
  onNavigateSection,
  onSelectProgram,
}: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-brand-ink text-slate-300 border-t border-white/10">
      <AcademicBgMotifs preset="contact" variant="dark" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-5 space-y-5">
            <a
              href="/"
              onClick={event => followInternalLink(event, () => onNavigatePage('home'))}
              aria-label="Akshar Academy Home"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-xl"
            >
              <BrandLogo variant="onDark" size="lg" />
            </a>
            <p className="text-sm leading-relaxed text-slate-300/80 max-w-sm">
              Building strong academic foundations and board exam confidence for
              Classes 5–12 through small-batch, concept-driven mentorship in
              Gujarat.
            </p>
            <nav aria-label="Akshar Academy social accounts" className="flex flex-wrap gap-3">
              {[
                {name: 'YouTube', href: 'https://www.youtube.com/channel/UCbuaZTBGQ7tBgBqO2kMm2Hw', Icon: Youtube},
                {name: 'Facebook', href: 'https://www.facebook.com/akshar.academy.vadodara/', Icon: Facebook},
                {name: 'Instagram', href: 'https://www.instagram.com/aksharacademybyarunsir/', Icon: Instagram},
              ].map(({name, href, Icon}) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-brand-ink">
                <Icon className="h-5 w-5" aria-hidden="true" />{name}<span className="sr-only"> (opens in a new tab)</span>
              </a>)}
            </nav>
            <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
              {COURSE_OFFERINGS.map(offering => <li key={offering.medium}>{offering.classes} · {offering.medium} · {offering.boards}</li>)}
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-white">Navigation</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <a
                  href="/"
                  onClick={event => followInternalLink(event, () => onNavigatePage('home'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Overview
                </a>
              </li>
              <li>
                <a
                  href="/#learning-lab"
                  onClick={event => followInternalLink(event, () => onNavigateSection('learning-lab'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Learning Lab
                </a>
              </li>
              <li>
                <a
                  href="/#faculties"
                  onClick={event => followInternalLink(event, () => onNavigateSection('faculties'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Our Faculties
                </a>
              </li>
              <li>
                <a
                  href="/#results"
                  onClick={event => followInternalLink(event, () => onNavigateSection('results'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Board Results
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={event => followInternalLink(event, () => onNavigatePage('about'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={event => followInternalLink(event, () => onNavigatePage('contact'))}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Admissions
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-sm font-semibold text-white">Programs</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProgram('foundation')}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Classes 5–8 Foundation
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProgram('board-prep')}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Classes 9–10 Board Prep
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onSelectProgram('higher-secondary')}
                  className="inline-flex min-h-9 items-center rounded px-1 -mx-1 hover:text-white transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Classes 11–12 Science
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-white">Campus &amp; Hours</h2>
            <ul className="space-y-2.5 text-sm">
              <li>2225, Shraddha Society, Near Ambikanagar, Gotri Road, Vadodara, Gujarat 390021</li>
              <li className="font-mono text-xs text-white/90 tabular-nums">
                <a
                  href="tel:+919016546909"
                  className="hover:text-white underline-offset-4 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  +91 90165 46909
                </a>
              </li>
              <li>
                <a
                  href="mailto:arunkumarpatel2225@gmail.com"
                  className="hover:text-white underline-offset-4 hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  arunkumarpatel2225@gmail.com
                </a>
              </li>
              <li>
                <a
                  href={WHATSAPP_CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-300 hover:text-green-200 underline underline-offset-4 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-300"
                >
                  Chat on WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li className="text-slate-400">Mon–Sat · 9:00 AM – 9:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <span>© 2026 Akshar Academy. All rights reserved.</span>
          <a href="https://mirayatech.in" target="_blank" rel="noopener noreferrer" className="hover:text-white underline underline-offset-4">Made with ❤️ by Miraya Tech Lab.</a>
        </div>
      </div>
    </footer>
  );
}
