import { useState } from 'react';
import { ExternalLink, ImageOff, Info, TrendingDown, TrendingUp, ZoomIn } from 'lucide-react';
import { gapPct, samples, type StockSample } from '../data/stocks';
import { useI18n } from '../i18n';
import { FILES, WHALEGROWUP_URL } from '../config';
import { asset, cx, isRealValue } from '../lib/utils';
import { tidyDeep } from '../lib/typography';
import { Lightbox } from './Lightbox';
import { Section, SectionHeader } from './ui';

const cards = tidyDeep(samples);

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

/** A. หน้าตาเว็บ WhaleGrowUp: ภาพหน้าจอจริง เลือกหัวข้อด้านล่าง และกดภาพเพื่อดูเต็มจอ */
function WhalegrowupPreview() {
  const { t } = useI18n();
  const keys = ['indices', 'ema', 'sr', 'gap', 'calendar'] as const;
  const [feature, setFeature] = useState<(typeof keys)[number]>('indices');
  const [zoom, setZoom] = useState<number | null>(null);
  const [broken, setBroken] = useState<Record<string, boolean>>({});
  const f = t.research.features[feature];
  const screens = keys.map((k) => FILES.whalegrowupScreens[k]).filter((src) => !broken[src]);
  const current = FILES.whalegrowupScreens[feature];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-lg font-semibold text-navy">
          <span aria-hidden>🐋 </span>
          {t.research.wgTitle}
        </h3>
        <span className="text-sm text-muted">{t.research.wgSubtitle}</span>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-xl shadow-navy/10">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2.5" aria-hidden>
          <span className="h-3 w-3 rounded-full bg-[#F87171]" />
          <span className="h-3 w-3 rounded-full bg-[#FBBF24]" />
          <span className="h-3 w-3 rounded-full bg-[#34D399]" />
          <span className="num ml-3 flex-1 truncate rounded-md bg-white px-3 py-1 text-xs text-muted ring-1 ring-line">whalegrowup</span>
        </div>
        {!broken[current] ? (
          <button type="button" onClick={() => setZoom(screens.indexOf(current))} aria-label={`${t.story.enlarge}: ${f.title}`} className="group relative block w-full cursor-zoom-in">
            <img
              key={feature}
              src={asset(current)}
              alt={`${t.research.screenshotAlt}: ${f.title}`}
              onError={() => setBroken((b) => ({ ...b, [current]: true }))}
              className="anim-fade-in aspect-[1512/803] w-full object-cover object-top"
            />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-navy/85 px-3.5 py-2 text-sm font-semibold text-white shadow-lg backdrop-blur transition group-hover:bg-royal">
              <ZoomIn className="h-4 w-4" aria-hidden />
              {t.story.enlarge}
            </span>
          </button>
        ) : (
          <div className="flex aspect-[1512/803] items-center justify-center bg-surface text-muted">
            <ImageOff className="h-10 w-10" aria-label="image unavailable" />
          </div>
        )}
      </div>

      <div role="tablist" aria-label={t.research.wgSubtitle} className="scrollbar-thin -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
        {keys.map((k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={feature === k}
            aria-controls="wg-feature"
            onClick={() => setFeature(k)}
            className={cx(
              'shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors',
              feature === k ? 'border-royal bg-royal text-white shadow-sm' : 'border-line bg-white text-ink hover:border-slateblue hover:text-royal',
            )}
          >
            {t.research.features[k].title}
          </button>
        ))}
      </div>
      <div id="wg-feature" role="tabpanel" aria-live="polite" className="mx-auto mt-4 max-w-3xl rounded-2xl bg-surface px-5 py-4 text-center text-[15px] leading-relaxed text-ink">
        <p className="font-semibold text-navy">{f.title}</p>
        <p className="mt-1">{f.desc}</p>
      </div>
      {isRealValue(WHALEGROWUP_URL) && (
        <div className="mt-4 text-center">
          <a href={WHALEGROWUP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-royal px-4 py-2 text-sm font-semibold text-white hover:bg-navy">
            {t.research.openSite}
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </div>
      )}

      {zoom !== null && <Lightbox images={screens} index={zoom} onIndex={setZoom} onClose={() => setZoom(null)} />}
    </div>
  );
}

function Bullets({ title, items, tone }: { title: string; items: string[]; tone: 'plain' | 'ok' | 'risk' }) {
  const head = { plain: 'text-navy', ok: 'text-ok', risk: 'text-risk' }[tone];
  return (
    <div>
      <p className={cx('text-xs font-semibold uppercase tracking-wide', head)}>{title}</p>
      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm leading-relaxed text-ink/90 marker:text-muted">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

/** B. ตัวอย่างการอ่านข้อมูลหุ้น 1 ตัว (การ์ดสั้น แสดงตลอด ไม่ต้องกดเปิด) */
function SampleCard({ s }: { s: StockSample }) {
  const { t, lang } = useI18n();
  const r = t.research;
  const g = gapPct(s);
  const Trend = s.aboveEma200 ? TrendingUp : TrendingDown;
  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-xl font-bold text-navy">
            <span className="num">{s.ticker}</span> <span className="text-base font-medium text-muted">· {s.company}</span>
          </h4>
          <p className="text-xs text-muted">{s.sector[lang]}</p>
        </div>
        <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', s.aboveEma200 ? 'bg-ok-bg text-ok' : 'bg-risk-bg text-risk')}>
          <Trend className="h-3.5 w-3.5" aria-hidden />
          {s.trend[lang]}
        </span>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-center">
        <div>
          <dt className="text-[11px] text-muted">{r.price}</dt>
          <dd className="num mt-0.5 font-semibold text-navy">${fmt(s.price)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">{r.target}</dt>
          <dd className="num mt-0.5 font-semibold text-navy">${fmt(s.targetPrice)}</dd>
        </div>
        <div>
          <dt className="text-[11px] text-muted">{r.gapLabel}</dt>
          <dd className={cx('num mt-0.5 font-semibold', g >= 0 ? 'text-ok' : 'text-risk')}>
            {g >= 0 ? '+' : ''}
            {fmt(g, 1)}%
          </dd>
        </div>
      </dl>

      <div className="mt-4 space-y-3">
        <Bullets title={r.read} items={s.read[lang]} tone="plain" />
        <Bullets title={r.bull} items={s.bull[lang]} tone="ok" />
        <Bullets title={r.bear} items={s.bear[lang]} tone="risk" />
      </div>
    </article>
  );
}

export function Research() {
  const { t } = useI18n();
  return (
    <Section id="research" tone="surface">
      <SectionHeader id="research" title={t.research.title} subtitle={t.research.subtitle} />
      <div className="space-y-12">
        <WhalegrowupPreview />
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-semibold text-navy">{t.research.sampleTitle}</h3>
            <span className="text-xs text-muted">{t.research.sampleHint}</span>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {cards.map((s) => (
              <SampleCard key={s.ticker} s={s} />
            ))}
          </div>
          <p className="mt-5 rounded-2xl border-l-4 border-royal bg-white px-5 py-4 text-[15px] leading-relaxed text-ink">{t.research.compare}</p>
          <p className="mt-3 flex items-start gap-2 text-xs text-muted">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
            <span>
              {t.research.disclaimer} · {t.research.source}
            </span>
          </p>
        </div>
      </div>
    </Section>
  );
}
