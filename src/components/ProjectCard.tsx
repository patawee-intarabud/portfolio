import { useState } from 'react';
import { ArrowRight, Star, ZoomIn } from 'lucide-react';
import type { Project } from '../data/projects';
import { useI18n } from '../i18n';
import { isRealValue, isShown } from '../lib/utils';
import { Lightbox } from './Lightbox';
import { CategoryBadge, ImageWithFallback, StatusBadge, Txt, categoryIcon } from './ui';

/** หัวการ์ดอัตโนมัติสำหรับผลงานที่ยังไม่มีรูป: สไตล์ Mini Dashboard */
/** ตัวเลขเด่นของผลงาน (projectItems.<id>.highlight) วางทับหัวการ์ด */
export function HighlightStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="relative">
      <p className="num text-2xl font-bold leading-none tracking-tight text-white sm:text-[28px]">{value}</p>
      <p className="mt-1 text-xs font-medium text-blue-100/90">{label}</p>
    </div>
  );
}

export function MiniDashboardHeader({ project, compact = false }: { project: Project; compact?: boolean }) {
  const { t } = useI18n();
  const highlight = (t.projectItems[project.id as keyof typeof t.projectItems] as { highlight?: { value: string; label: string } }).highlight;
  const Icon = categoryIcon[project.category];
  const tone = {
    business: 'from-navy via-[#123463] to-royal',
    investment: 'from-[#071528] via-navy to-[#1e3a8a]',
    esg: 'from-navy via-[#0d3b4f] to-[#0f6b5c]',
    ai: 'from-navy via-[#1a3f86] to-slateblue',
  }[project.category];
  return (
    <div className={`relative flex h-full w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${tone} p-4 text-white`}>
      <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div className="relative flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 ring-1 ring-white/20">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className={project.featured && !compact ? 'hidden' : 'flex items-end gap-1'} aria-hidden>
          {[40, 65, 50, 80, 60].map((h, i) => (
            <span key={i} className="w-1.5 rounded-sm bg-white/30" style={{ height: `${h / (compact ? 4 : 3)}px` }} />
          ))}
        </div>
      </div>
      {highlight && !compact && <HighlightStat {...highlight} />}
      <ul className="relative flex flex-wrap gap-1.5" aria-label="Frameworks">
        {project.frameworks.slice(0, 3).map((f) => (
          <li key={f} className="rounded-md bg-white/12 px-2 py-0.5 text-xs font-medium text-blue-50 ring-1 ring-white/15">
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const { t } = useI18n();
  const item = t.projectItems[project.id as keyof typeof t.projectItems];
  const tools = project.tools.filter(isShown);
  const hasCover = isRealValue(project.coverImage);
  const [zoom, setZoom] = useState(false);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-0.5 hover:border-slateblue/40 hover:shadow-lg hover:shadow-navy/5">
      <div className="relative aspect-[16/10] overflow-hidden">
        {project.featured && (
          <span className="absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-navy shadow-sm">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden />
            {t.projects.featured}
          </span>
        )}
        {hasCover && project.coverInfographic ? (
          // อินโฟกราฟิกจาก Canva มีหัวข้อและตัวเลขในภาพแล้ว: แสดงเต็มภาพบนพื้นสีเดียวกับภาพ ไม่ครอบตัด ไม่วางตัวเลขซ้ำ
          <ImageWithFallback
            sources={[project.coverImage!]}
            alt={`${item.title}: ${item.highlight?.value ?? ''} ${item.highlight?.label ?? ''}`.trim()}
            className="h-full w-full bg-[#0b1b33] object-contain transition duration-500 group-hover:scale-[1.02]"
            fallback={<MiniDashboardHeader project={project} />}
          />
        ) : hasCover ? (
          <>
            <ImageWithFallback
              sources={[project.coverImage!]}
              alt={item.title}
              className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.03] ${project.coverPosition === 'top' ? 'object-top' : ''}`}
              fallback={<MiniDashboardHeader project={project} />}
            />
            {item.highlight && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy from-25% via-navy/85 to-transparent pl-4 pr-14 pb-3 pt-14">
                <HighlightStat {...item.highlight} />
              </div>
            )}
          </>
        ) : (
          <MiniDashboardHeader project={project} />
        )}
        {/* ปุ่มขยายอยู่มุมขวาล่าง เพราะภาพปกส่วนใหญ่มีหัวข้อมุมซ้ายบน */}
        {hasCover && (
          <button
            type="button"
            onClick={() => setZoom(true)}
            aria-label={`${t.story.enlarge}: ${item.title}`}
            className="no-print absolute bottom-3 right-3 z-20 rounded-full bg-white/95 p-2 text-navy shadow-sm transition hover:bg-white hover:text-royal"
          >
            <ZoomIn className="h-4 w-4" aria-hidden />
          </button>
        )}
      </div>

      {zoom && hasCover && <Lightbox images={[project.coverImage!]} index={0} onIndex={() => {}} onClose={() => setZoom(false)} />}

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <CategoryBadge category={project.category} />
          <StatusBadge status={project.status} />
        </div>
        <h3 className="text-lg font-semibold leading-snug text-navy">
          <button
            type="button"
            onClick={onOpen}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            aria-haspopup="dialog"
          >
            {item.title}
          </button>
        </h3>
        {item.period && <p className="num mt-1 text-xs text-muted">{item.period}</p>}
        <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{item.tagline}</p>

        <ul className="mt-4 space-y-1.5 text-sm text-ink">
          {item.facts.slice(0, 2).map((f) => (
            <li key={f} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slateblue" aria-hidden />
              <span>{f}</span>
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-5">
          {tools.length > 0 && (
            <ul className="mb-4 flex flex-wrap gap-1.5" aria-label={t.story.steps.tools}>
              {tools.map((tool) => (
                <li key={tool}>
                  <Txt value={tool} className="inline-flex rounded-md bg-surface px-2 py-0.5 text-xs text-muted ring-1 ring-line" />
                </li>
              ))}
            </ul>
          )}
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-royal" aria-hidden>
            {t.projects.viewStory}
            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
      {/* วง focus ครอบทั้งการ์ดเมื่อกดแท็บมาที่ปุ่มชื่อผลงาน */}
      <span className="pointer-events-none absolute inset-0 rounded-2xl ring-royal group-has-[button:focus-visible]:ring-3" aria-hidden />
    </article>
  );
}
