import { Briefcase, ChartLine, GraduationCap, Languages, Sparkles, Store, type LucideIcon } from 'lucide-react';
import { courses } from '../data/education';
import { PROFILE } from '../config';
import { useI18n } from '../i18n';
import { isRealValue } from '../lib/utils';
import { Section, SectionHeader, Txt } from './ui';

function TimelineItem({ icon: Icon, children, last }: { icon: LucideIcon; children: React.ReactNode; last?: boolean }) {
  return (
    <li className="relative pb-8 pl-14 last:pb-0">
      {!last && <span className="absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-px bg-line" aria-hidden />}
      <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-tint text-royal ring-4 ring-white">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      {children}
    </li>
  );
}

export function Experience() {
  const { t } = useI18n();
  const e = t.experience;
  const skillIcons: LucideIcon[] = [Briefcase, ChartLine, Sparkles, Languages];

  return (
    <Section id="experience" tone="white">
      <SectionHeader id="experience" title={e.title} subtitle={e.subtitle} />

      <div className="grid gap-12 lg:grid-cols-2">
        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-muted">{e.educationTitle}</h3>
          <ol>
            <TimelineItem icon={GraduationCap} last>
              <div className="rounded-2xl border border-line bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-navy">{e.degree}</p>
                    <p className="text-sm text-ink">{e.school}</p>
                  </div>
                  <span className="rounded-full bg-wip-bg px-2.5 py-0.5 text-xs font-semibold text-wip">{e.period}</span>
                </div>
                {isRealValue(PROFILE.gpa) && (
                  <p className="mt-3 text-sm">
                    <span className="text-muted">{e.gpaLabel}: </span>
                    <span className="num font-semibold text-navy">{PROFILE.gpa}</span>
                  </p>
                )}
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{e.coursesTitle}</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {courses.map((c) => (
                    <li key={c} className="rounded-md bg-surface px-2 py-0.5 text-xs text-ink ring-1 ring-line">
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            </TimelineItem>
          </ol>

          <h3 className="mb-5 mt-10 text-sm font-semibold uppercase tracking-wide text-muted">{e.workTitle}</h3>
          <ol>
            {e.jobs.map((job, i) => (
              <TimelineItem key={job.role} icon={Store} last={i === e.jobs.length - 1}>
                <div className="rounded-2xl border border-line bg-white p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="font-semibold text-navy">{job.role}</p>
                    <span className="num text-sm text-muted">{job.period}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-royal">{job.org}</p>
                  <p className="mt-2 text-sm text-ink">{job.desc}</p>
                </div>
              </TimelineItem>
            ))}
          </ol>
        </div>

        <div>
          <h3 className="mb-5 text-sm font-semibold uppercase tracking-wide text-muted">{e.skillsTitle}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {e.skills.map((g, i) => {
              const Icon = skillIcons[i];
              return (
                <div key={g.title} className="rounded-2xl border border-line bg-surface p-5">
                  <p className="flex items-center gap-2 font-semibold text-navy">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-royal ring-1 ring-line">
                      <Icon className="h-4 w-4" aria-hidden />
                    </span>
                    {g.title}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm">
                    {g.items.map((s) => (
                      <li key={s} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slateblue" aria-hidden />
                        <Txt value={s} />
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
