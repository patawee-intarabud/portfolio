import { useEffect, useState } from 'react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { categoryOrder, projects } from '../data/projects';
import { useI18n } from '../i18n';

/** โหลดแยก (lazy) เพื่อให้หน้าแรกเปิดเร็ว: Recharts มีขนาดใหญ่ */
export default function CategoryChart() {
  const { t } = useI18n();
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const on = () => setWide(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  const data = categoryOrder.map((c) => ({
    name: t.projects.categoriesShort[c],
    full: t.projects.categories[c],
    done: projects.filter((p) => p.category === c && p.status === 'done').length,
    inProgress: projects.filter((p) => p.category === c && p.status === 'inProgress').length,
  }));
  const total = data.reduce((n, d) => n + d.done + d.inProgress, 0);
  const colors = ['#1D4ED8', '#0891B2', '#6366F1', '#14B8A6'];
  return (
    <>
    {/* มือถือ/แท็บเล็ต: แถบสัดส่วนเดียวพร้อมตัวเลข ใช้พื้นที่ราว 100px และอ่านได้ทันที (จอ lg ขึ้นไปใช้กราฟแท่งด้านล่าง) */}
    <figure className="w-full rounded-2xl border border-line bg-white p-4 lg:hidden">
      <figcaption className="mb-3 flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-navy">{t.projects.chartTitle}</span>
        <span className="num text-sm text-muted">{total}</span>
      </figcaption>
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={data.map((d) => `${d.full}: ${d.done + d.inProgress}`).join(', ')}>
        {data.map((d, i) => (
          <span key={d.name} style={{ flexGrow: d.done + d.inProgress, backgroundColor: colors[i % colors.length] }} />
        ))}
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm text-ink">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
            <span className="truncate">{d.name}</span>
            <span className="num ml-auto font-semibold text-navy">{d.done + d.inProgress}</span>
          </li>
        ))}
      </ul>
    </figure>
    {wide && (
    <figure className="hidden w-full rounded-2xl border border-line bg-white p-4 lg:block lg:w-[380px]">
      <figcaption className="mb-1 text-sm font-semibold text-navy">{t.projects.chartTitle}</figcaption>
      <p className="mb-2 text-xs text-muted">{t.projects.chartCaption}</p>
      <div className="h-40" role="img" aria-label={data.map((d) => `${d.full}: ${d.done + d.inProgress}`).join(', ')}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: 8, bottom: 0, left: 0 }} barSize={14}>
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 12, fill: '#1E293B' }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: '#EFF6FF' }}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.full ?? ''}
              contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 13 }}
            />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="done" name={t.projects.status.done} stackId="s" fill="#1D4ED8" radius={[0, 0, 0, 0]} />
            <Bar dataKey="inProgress" name={t.projects.status.inProgress} stackId="s" fill="#93C5FD" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
    )}
    </>
  );
}

