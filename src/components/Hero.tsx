import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Download, Mail, Pause, Play, ZoomIn } from 'lucide-react';
import { useI18n } from '../i18n';
import { CONTACT, ENABLE_HERO_VIDEO, FILES, HERO_VIDEO_SRC, PROFILE } from '../config';
import { projects } from '../data/projects';
import { asset, isRealValue } from '../lib/utils';
import { ImageWithFallback, Txt, useAssetExists } from './ui';
import { Lightbox } from './Lightbox';
import { useResumeFile } from './Navbar';

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

function HeroVideo() {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [playing]);

  if (failed) return null;
  return (
    <>
      <video
        ref={ref}
        className="absolute inset-0 h-full w-full object-cover opacity-35"
        src={asset(HERO_VIDEO_SRC)}
        muted
        loop
        playsInline
        autoPlay={!reduced}
        preload="metadata"
        aria-hidden
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? t.hero.videoPause : t.hero.videoPlay}
        className="no-print absolute bottom-4 right-4 z-10 rounded-full bg-white/15 p-2.5 text-white backdrop-blur transition hover:bg-white/25"
      >
        {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>
    </>
  );
}

function Monogram() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy via-[#12305a] to-royal">
      <span className="text-7xl font-bold tracking-tight text-white/95 sm:text-8xl">{PROFILE.monogram}</span>
    </div>
  );
}

export function Hero() {
  const { t, lang } = useI18n();
  const resume = useResumeFile();
  const primaryName = lang === 'th' ? PROFILE.nameTh : isRealValue(PROFILE.nameEn) ? PROFILE.nameEn : PROFILE.logoName;
  const secondaryName = lang === 'th' ? PROFILE.nameEn : PROFILE.nameTh;
  const hasPhoto = useAssetExists(FILES.profileImages[0]);
  const [zoomPhoto, setZoomPhoto] = useState(false);

  return (
    <section id="overview" aria-labelledby="overview-title" className="print-light relative overflow-hidden bg-gradient-to-br from-navy via-[#0f2b52] to-[#1e4fa3] text-white">
      <div className="hero-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-slateblue/25 blur-3xl" aria-hidden />
      {ENABLE_HERO_VIDEO && <HeroVideo />}

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-28 pt-8 sm:px-8 sm:pt-20 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_340px] lg:pb-32">
        <div className="anim-fade-up">
          <p className="mb-4 text-sm font-medium tracking-wide text-blue-200">{t.hero.eyebrow}</p>
          <h1 id="overview-title" className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            {primaryName}
          </h1>
          <p className="mt-2 text-lg text-blue-100">
            <Txt value={secondaryName} />
            {lang === 'th' && <span className="text-blue-200"> · {t.hero.nickname}</span>}
          </p>
          <p className={`mt-4 max-w-3xl text-base leading-relaxed text-blue-50 sm:mt-6 ${lang === 'th' ? 'sm:text-lg lg:text-base xl:text-lg' : 'lg:text-[15px] xl:text-base'}`}>{t.hero.tagline}</p>
          {/* หลักฐานสำคัญ 3 ข้อ */}
          <ul aria-label={t.hero.proofTitle} className="mt-4 grid max-w-2xl gap-2 sm:mt-6 sm:grid-cols-3 sm:gap-2.5">
            {t.hero.proofs.map((p) => (
              <li key={p.label} className="rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 backdrop-blur-sm">
                <p className="text-base font-bold leading-tight text-white">{p.value}</p>
                <p className="mt-1 text-xs leading-snug text-blue-100/90">{p.label}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-100 sm:mt-5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
            {t.hero.seeking}
          </p>
          <div className="no-print mt-5 flex flex-wrap gap-3 sm:mt-8">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-navy shadow-sm transition hover:bg-tint"
            >
              {t.hero.ctaPrimary}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </a>
            <a
              href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t.contact.mailSubject)}`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {t.hero.ctaEmail}
            </a>
            {resume.exists && (
              <a
                href={asset(resume.path)}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
              >
                <Download className="h-4 w-4" aria-hidden />
                {t.hero.ctaSecondary}
              </a>
            )}
          </div>
        </div>

        <div className="anim-fade-up relative mx-auto w-full max-w-[300px] lg:max-w-[340px]" style={{ animationDelay: '80ms' }}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/20 shadow-2xl shadow-black/30">
            <ImageWithFallback
              sources={FILES.profileImages}
              alt={t.hero.photoAlt}
              className="h-full w-full object-cover"
              fallback={<Monogram />}
            />
            {hasPhoto && (
              <button
                type="button"
                onClick={() => setZoomPhoto(true)}
                aria-label={t.story.enlarge}
                className="no-print group absolute inset-0 cursor-zoom-in focus-visible:outline-offset-[-3px]"
              >
                <ZoomIn className="absolute right-3 top-3 h-8 w-8 rounded-full bg-navy/60 p-1.5 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100 max-lg:opacity-100" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </div>
      {zoomPhoto && <Lightbox images={[FILES.profileImages[0]]} index={0} onIndex={() => {}} onClose={() => setZoomPhoto(false)} />}
    </section>
  );
}

export function KpiBar() {
  const { t } = useI18n();
  const items = [
    { value: String(projects.length), label: t.kpi.projects.label, note: t.kpi.projects.note },
    { value: t.kpi.edu.value, label: t.kpi.edu.label, note: t.kpi.edu.note },
    ...(isRealValue(PROFILE.gpa) ? [{ value: PROFILE.gpa, label: t.kpi.gpa.label, note: t.kpi.gpa.note }] : []),
    { value: t.kpi.service.value, label: t.kpi.service.label, note: t.kpi.service.note },
  ];
  return (
    <div className="relative z-10 mx-auto -mt-16 max-w-6xl px-5 sm:px-8">
      <dl className={`grid grid-cols-2 overflow-hidden rounded-2xl border border-line bg-white shadow-lg shadow-navy/5 ${items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
        {items.map((k, i) => (
          <div
            key={k.label}
            className={[
              'p-5 sm:p-6',
              items.length === 3 && i === 2 ? 'col-span-2 lg:col-span-1' : '',
              i % 2 === 1 ? 'border-l border-line' : '',
              i >= 2 ? 'border-t border-line lg:border-t-0' : '',
              i >= 1 ? 'lg:border-l' : '',
            ].join(' ')}
          >
            <dt className="text-sm font-medium text-muted">{k.label}</dt>
            <dd className={`${/^[\d.+]+$/.test(k.value) ? 'num' : ''} mt-1 text-2xl font-semibold sm:text-3xl text-navy`}>{k.value}</dd>
            <dd className="mt-1 text-xs text-muted">{k.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
