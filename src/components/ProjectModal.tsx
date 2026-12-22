import { useEffect, useState, type ReactNode } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, Flag, ImageOff, Layers, Lightbulb, ListChecks, Target, Wrench, X, ZoomIn, type LucideIcon } from 'lucide-react';
import type { Project } from '../data/projects';
import { useI18n } from '../i18n';
import { isRealValue, isShown } from '../lib/utils';
import { Lightbox } from './Lightbox';
import { MiniDashboardHeader } from './ProjectCard';
import { CategoryBadge, Chip, ImageWithFallback, StatusBadge, Txt, useDialog } from './ui';

const BrokenImage = ({ className = '' }: { className?: string }) => (
  <span role="img" aria-label="image unavailable" className={`flex h-full w-full items-center justify-center bg-surface text-muted ${className}`}>
    <ImageOff className="h-8 w-8" aria-hidden />
  </span>
);

type Tone = 'blue' | 'violet' | 'indigo' | 'slate' | 'green' | 'amber';
const TONE: Record<Tone, string> = {
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
};

/** หัวข้อแต่ละขั้น: ไอคอนในวงกลมสีตามความหมาย + เลขขั้นเล็ก */
function Step({ n, icon: Icon, title, tone, children }: { n: number; icon: LucideIcon; title: string; tone: Tone; children: ReactNode }) {
  return (
    <section className="relative grid grid-cols-[44px_minmax(0,1fr)] gap-x-4" aria-label={`${n}. ${title}`}>
      <span className={`relative flex h-11 w-11 items-center justify-center rounded-2xl ring-1 ${TONE[tone]}`}>
        <Icon className="h-5 w-5" aria-hidden />
        <span className="num absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-navy shadow ring-1 ring-line">{n}</span>
      </span>
      <div>
        <h3 className="pt-2.5 text-base font-semibold text-navy">{title}</h3>
        <div className="mt-2 max-w-[70ch] leading-relaxed text-ink/90">{children}</div>
      </div>
    </section>
  );
}

export function ProjectModal({
  list,
  id,
  onNavigate,
  onClose,
}: {
  list: Project[];
  id: string;
  onNavigate: (id: string) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [lightbox, setLightbox] = useState<number | null>(null);
  // Lightbox เป็นพี่น้องของป๊อปอัพ (ไม่ใช่ลูก) จึงให้ป๊อปอัพเปิดอยู่ตลอด แล้วให้ Lightbox คืนโฟกัสไปที่รูปย่อเอง
  const ref = useDialog(true, onClose);

  const idx = Math.max(0, list.findIndex((p) => p.id === id));
  const project = list[idx];
  const item = t.projectItems[project.id as keyof typeof t.projectItems];
  // ส่วน Case study เพิ่มเติม มีเฉพาะบางผลงาน (projectItems.<id>.metrics / challenges)
  const extra = item as {
    metrics?: { value: string; label: string }[];
    metricsNote?: string;
    challenges?: { problem: string; fix: string }[];
  };
  const prev = list[(idx - 1 + list.length) % list.length];
  const next = list[(idx + 1) % list.length];

  const gallery = (project.gallery ?? []).filter(isRealValue);
  const tools = project.tools.filter(isShown);
  const s = t.story.steps;
  const outcomeN = tools.length ? 5 : 4; // ไม่มีเครื่องมือ = ซ่อนขั้นนี้และเลื่อนเลขขั้นถัดไป

  useEffect(() => {
    ref.current?.querySelector('[data-scroll]')?.scrollTo({ top: 0 });
  }, [id, ref]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 lg:p-6" role="presentation">
      <div className="anim-fade-in absolute inset-0 bg-navy/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-title"
        tabIndex={-1}
        className="anim-pop relative flex h-full w-full max-w-5xl flex-col overflow-hidden bg-white shadow-2xl sm:h-[min(94vh,1000px)] sm:rounded-3xl"
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-7">
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => onNavigate(prev.id)} aria-label={t.story.prev} className="rounded-md p-2 text-muted hover:bg-surface hover:text-navy">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <span className="num text-sm text-muted">
              {idx + 1} / {list.length}
            </span>
            <button type="button" onClick={() => onNavigate(next.id)} aria-label={t.story.next} className="rounded-md p-2 text-muted hover:bg-surface hover:text-navy">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
          <button type="button" onClick={onClose} aria-label={t.story.close} className="inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-surface hover:text-navy">
            <span className="hidden sm:inline">Esc</span>
            <X className="h-5 w-5" />
          </button>
        </header>

        <div data-scroll className="flex-1 overflow-y-auto">
          {/* รูปปกแสดงเต็มภาพ (object-contain) เพราะส่วนใหญ่เป็นสไลด์/รายงานที่ถ้าครอบตัดจะอ่านไม่รู้เรื่อง */}
          <div className={isRealValue(project.coverImage) ? 'relative h-56 bg-navy sm:h-[400px]' : 'relative h-44 sm:h-64'}>
            {isRealValue(project.coverImage) ? (
              gallery.length > 0 ? (
                <button type="button" onClick={() => setLightbox(Math.max(0, gallery.indexOf(project.coverImage!)))} aria-label={`${t.story.enlarge} 1`} className="group block h-full w-full">
                  <ImageWithFallback key={project.id} eager sources={[project.coverImage]} alt="" className="h-full w-full object-contain" fallback={<MiniDashboardHeader project={project} compact />} />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-navy shadow transition group-hover:bg-white">
                    <ZoomIn className="h-4 w-4" aria-hidden />
                    {t.story.enlarge}
                  </span>
                </button>
              ) : (
                <ImageWithFallback key={project.id} eager sources={[project.coverImage]} alt="" className="h-full w-full object-contain" fallback={<MiniDashboardHeader project={project} compact />} />
              )
            ) : (
              <MiniDashboardHeader project={project} compact />
            )}
          </div>

          <div className="mx-auto max-w-4xl px-5 py-7 sm:px-10">
            <div className="flex flex-wrap items-center gap-3">
              <CategoryBadge category={project.category} />
              <StatusBadge status={project.status} />
              {item.period && <span className="num text-xs text-muted">{item.period}</span>}
            </div>
            <h2 id="story-title" className="mt-3 text-2xl font-bold leading-snug text-navy sm:text-3xl">
              {item.title}
            </h2>
            <p className="mt-2 text-muted">{item.tagline}</p>

            {/* สรุปสั้น: ตัวเลขเด่น + บทบาท ให้คนที่กวาดตาเห็นก่อนอ่านรายละเอียด */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-line">
              <p className="border-b border-line bg-surface px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted">
                <span aria-hidden>⚡ </span>
                {t.story.glance}
              </p>
              <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)]">
                {item.highlight && (
                  <div className="bg-navy px-5 py-4 text-white">
                    <p className="text-xs font-medium text-blue-100/80">
                      <span aria-hidden>🏆 </span>
                      {t.story.glanceResult}
                    </p>
                    <p className="num mt-1 text-3xl font-bold leading-none tracking-tight">{item.highlight.value}</p>
                    <p className="mt-1.5 text-sm text-blue-100/90">{item.highlight.label}</p>
                  </div>
                )}
                <div className="px-5 py-4">
                  <p className="text-xs font-medium text-muted">
                    <span aria-hidden>🙋 </span>
                    {t.story.glanceRole}
                  </p>
                  <p className="mt-1 font-medium leading-relaxed text-navy">{item.role}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {item.facts.map((f) => (
                <div key={f} className="rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-navy">
                  {f}
                </div>
              ))}
            </div>

            <div className="mt-10 space-y-9">
              <Step n={1} icon={Target} tone="blue" title={s.context}>
                <p>{item.context}</p>
              </Step>

              <Step n={2} icon={Flag} tone="violet" title={s.role}>
                <Txt as="p" value={item.role} />
              </Step>

              <Step n={3} icon={Layers} tone="indigo" title={s.process}>
                <ol className="grid gap-2 sm:grid-cols-2">
                  {item.process.map((p, i) => (
                    <li key={p} className="relative flex gap-3 rounded-xl border border-line bg-white p-3 text-sm">
                      <span className="num flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-royal text-xs font-semibold text-white">{i + 1}</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ol>
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-muted">{t.story.frameworks}:</span>
                  {project.frameworks.map((f) => (
                    <Chip key={f} className="bg-tint text-royal">
                      {f}
                    </Chip>
                  ))}
                </div>
              </Step>

              {tools.length > 0 && (
                <Step n={4} icon={Wrench} tone="slate" title={s.tools}>
                  <div className="flex flex-wrap gap-1.5">
                    {tools.map((tool) => (
                      <Txt key={tool} value={tool} className="rounded-md bg-surface px-2.5 py-1 text-sm ring-1 ring-line" />
                    ))}
                  </div>
                </Step>
              )}

              <Step n={outcomeN} icon={ListChecks} tone="green" title={s.outcome}>
                <p className={project.status === 'done' ? 'flex gap-2 rounded-xl bg-ok-bg px-4 py-3 text-ok ring-1 ring-emerald-200' : 'flex gap-2 rounded-xl bg-wip-bg px-4 py-3 text-wip ring-1 ring-amber-200'}>
                  <span aria-hidden>{project.status === 'done' ? '✅' : '🚧'}</span>
                  <span>{item.outcome}</span>
                </p>
                {extra.metrics && extra.metrics.length > 0 && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">{t.story.metrics}</p>
                    <dl className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2 lg:grid-cols-4">
                      {extra.metrics.map((m) => (
                        <div key={m.label} className="rounded-xl border border-line bg-white px-3 py-3">
                          <dt className="sr-only">{m.label}</dt>
                          <dd className="num text-xl font-bold leading-tight text-navy sm:text-2xl">{m.value}</dd>
                          <dd className="mt-1 text-xs leading-snug text-muted">{m.label}</dd>
                        </div>
                      ))}
                    </dl>
                    {extra.metricsNote && <p className="mt-2 text-xs text-muted">* {extra.metricsNote}</p>}
                  </div>
                )}
              </Step>

              {extra.challenges && extra.challenges.length > 0 && (
                <Step n={outcomeN + 1} icon={AlertTriangle} tone="indigo" title={t.story.challenges}>
                  <ul className="space-y-3">
                    {extra.challenges.map((c) => (
                      <li key={c.problem} className="grid gap-2 rounded-xl border border-line p-3 text-sm sm:grid-cols-2 sm:gap-4">
                        <p>
                          <span className="mb-0.5 block text-xs font-semibold text-red-700">{t.story.problem}</span>
                          {c.problem}
                        </p>
                        <p>
                          <span className="mb-0.5 block text-xs font-semibold text-emerald-700">{t.story.fix}</span>
                          {c.fix}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Step>
              )}

              {isShown(item.takeaway) && (
                <Step n={outcomeN + (extra.challenges?.length ? 2 : 1)} icon={Lightbulb} tone="amber" title={s.takeaway}>
                  <p className="rounded-xl border-l-4 border-amber-400 bg-amber-50/60 px-4 py-3">
                    <Txt value={item.takeaway} />
                  </p>
                </Step>
              )}
            </div>

            {gallery.length > 0 && (
              <div className="mt-10">
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">{t.story.gallery}</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {gallery.map((g, i) => (
                    <button key={g} type="button" onClick={() => setLightbox(i)} aria-label={`${t.story.enlarge} ${i + 1}`} className="group relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-surface">
                      <ImageWithFallback sources={[g]} alt="" className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.03]" fallback={<BrokenImage />} />
                      <ZoomIn className="absolute bottom-2 right-2 h-5 w-5 rounded bg-white/90 p-0.5 text-navy opacity-0 transition group-hover:opacity-100" aria-hidden />
                    </button>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

        <footer className="grid grid-cols-2 border-t border-line text-sm">
          <button type="button" onClick={() => onNavigate(prev.id)} className="flex items-center gap-2 px-5 py-3 text-left hover:bg-surface sm:px-7">
            <ChevronLeft className="h-4 w-4 shrink-0 text-muted" aria-hidden />
            <span className="min-w-0">
              <span className="block text-xs text-muted">{t.story.prev}</span>
              <span className="block truncate font-medium text-navy">{t.projectItems[prev.id as keyof typeof t.projectItems].title}</span>
            </span>
          </button>
          <button type="button" onClick={() => onNavigate(next.id)} className="flex items-center justify-end gap-2 border-l border-line px-5 py-3 text-right hover:bg-surface sm:px-7">
            <span className="min-w-0">
              <span className="block text-xs text-muted">{t.story.next}</span>
              <span className="block truncate font-medium text-navy">{t.projectItems[next.id as keyof typeof t.projectItems].title}</span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted" aria-hidden />
          </button>
        </footer>
      </div>

      {lightbox !== null && <Lightbox images={gallery} index={lightbox} onIndex={setLightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}
