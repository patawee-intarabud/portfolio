import { useEffect, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';
import { useI18n } from '../i18n';
import { FILES, PROFILE } from '../config';
import { asset, cx } from '../lib/utils';
import { useAssetExists } from './ui';

export const NAV_SECTIONS = ['overview', 'projects', 'research', 'experience', 'contact'] as const;

export function LangToggle() {
  const { lang, setLang, t } = useI18n();
  return (
    <div role="group" aria-label={t.nav.switchLang} className="flex items-center rounded-lg border border-line bg-white p-0.5 text-sm font-semibold">
      {(['th', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          aria-label={l === 'th' ? 'ภาษาไทย' : 'English'}
          className={cx(
            'rounded-md px-2.5 py-1 transition-colors',
            lang === l ? 'bg-royal text-white' : 'text-muted hover:text-navy',
          )}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function useResumeFile() {
  const { lang } = useI18n();
  const path = lang === 'th' ? FILES.resumeTh : FILES.resumeEn;
  return { path, exists: useAssetExists(path) };
}

export function Navbar() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('overview');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const resume = useResumeFile();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      // เมนูที่ไฮไลต์ = ส่วนสุดท้ายที่หัวส่วนเลยกลางจอมาแล้ว · เลื่อนสุดหน้า = ส่วนสุดท้ายเสมอ (ส่วนติดต่อสั้น บนจอสูงไม่ถึงกลางจอ)
      let current: string = NAV_SECTIONS[0];
      for (const id of NAV_SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.5) current = id;
      }
      if (max > 0 && window.scrollY >= max - 2) current = NAV_SECTIONS[NAV_SECTIONS.length - 1];
      setActive(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={cx(
        'no-print sticky top-0 z-40 border-b bg-white/90 backdrop-blur transition-shadow',
        scrolled ? 'border-line shadow-sm' : 'border-transparent',
      )}
    >
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-md focus:bg-royal focus:px-3 focus:py-2 focus:text-white"
      >
        {t.nav.skip}
      </a>
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
        <a href="#overview" className="flex items-baseline gap-2 font-semibold text-navy" onClick={() => setOpen(false)}>
          <span className="whitespace-nowrap text-lg tracking-tight">{PROFILE.logoName}</span>
          <span className="hidden text-line min-[360px]:inline" aria-hidden>
            |
          </span>
          <span className="hidden text-sm font-medium text-muted min-[360px]:inline">Portfolio</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={cx(
                  'relative rounded-md px-3 py-2 text-[15px] font-medium transition-colors',
                  "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-royal after:transition-transform after:content-['']",
                  active === id ? 'text-royal after:scale-x-100' : 'text-ink after:scale-x-0 hover:text-royal',
                )}
              >
                {t.nav[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <LangToggle />
          {resume.exists && (
            <a
              href={asset(resume.path)}
              target="_blank"
              rel="noopener"
              className="hidden items-center gap-1.5 rounded-lg bg-royal px-3.5 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy sm:inline-flex"
            >
              <Download className="h-4 w-4" aria-hidden />
              {t.nav.resume}
            </a>
          )}
          <button
            type="button"
            className="rounded-md p-2 text-navy lg:hidden"
            aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </nav>
      {/* แถบความคืบหน้าการอ่าน */}
      <div className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-royal to-slateblue" style={{ transform: `scaleX(${progress})` }} aria-hidden />

      {open && (
        <div id="mobile-menu" className="anim-fade-in border-t border-line bg-white lg:hidden">
          <ul className="mx-auto max-w-6xl px-5 py-3">
            {NAV_SECTIONS.map((id) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={() => setOpen(false)}
                  className={cx('block rounded-md px-3 py-3 font-medium', active === id ? 'bg-tint text-royal' : 'text-ink')}
                >
                  {t.nav[id]}
                </a>
              </li>
            ))}
            {resume.exists && (
              <li className="sm:hidden">
                <a href={asset(resume.path)} target="_blank" rel="noopener" className="block rounded-md px-3 py-3 font-semibold text-royal">
                  {t.nav.resume}
                </a>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
