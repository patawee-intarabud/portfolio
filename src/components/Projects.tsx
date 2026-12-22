import { lazy, Suspense, useMemo, useState } from 'react';
import { categoryOrder, projects, type CategoryId } from '../data/projects';
import { useI18n } from '../i18n';
import { cx } from '../lib/utils';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';
import { HideOnError, Section, SectionHeader, categoryIcon } from './ui';

type Filter = 'all' | CategoryId;

const CategoryChart = lazy(() => import('./CategoryChart'));

export function Projects() {
  const { t } = useI18n();
  const [filter, setFilter] = useState<Filter>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = useMemo(() => (filter === 'all' ? projects : projects.filter((p) => p.category === filter)), [filter]);
  const filters: Filter[] = ['all', ...categoryOrder];

  return (
    <Section id="projects" tone="white" className="pt-20 sm:pt-24">
      <SectionHeader id="projects" title={t.projects.title} subtitle={t.projects.subtitle} aside={<HideOnError><Suspense fallback={<div className="h-[230px] w-full rounded-2xl border border-line bg-surface lg:w-[380px]" />}><CategoryChart /></Suspense></HideOnError>} />

      <div role="group" aria-label={t.projects.filterLabel} className="no-print scrollbar-thin -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => {
          const count = f === 'all' ? projects.length : projects.filter((p) => p.category === f).length;
          const Icon = f === 'all' ? null : categoryIcon[f];
          const label = f === 'all' ? t.projects.all : t.projects.categories[f];
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              aria-label={`${label} (${count} ${t.projects.count})`}
              className={cx(
                'inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
                filter === f ? 'border-royal bg-royal text-white' : 'border-line bg-white text-ink hover:border-slateblue hover:text-royal',
              )}
            >
              {Icon && <Icon className="h-4 w-4" aria-hidden />}
              {label}
              <span className={cx('num rounded-full px-1.5 text-xs', filter === f ? 'bg-white/20' : 'bg-surface text-muted')}>{count}</span>
            </button>
          );
        })}
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} {t.projects.count}
      </p>

      {visible.length === 0 ? (
        <p className="text-muted">{t.projects.empty}</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <div key={p.id} className="anim-fade-up" style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}>
              <ProjectCard project={p} onOpen={() => setOpenId(p.id)} />
            </div>
          ))}
        </div>
      )}

      {openId && <ProjectModal list={visible} id={openId} onNavigate={setOpenId} onClose={() => setOpenId(null)} />}
    </Section>
  );
}
