import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Briefcase, ChartLine, Leaf, Sparkles, CircleCheck, Clock, type LucideIcon } from 'lucide-react';
import type { CategoryId, Status } from '../data/projects';
import { useI18n } from '../i18n';
import { cx, isPlaceholder, isShown, asset } from '../lib/utils';

export const categoryIcon: Record<CategoryId, LucideIcon> = {
  business: Briefcase,
  investment: ChartLine,
  esg: Leaf,
  ai: Sparkles,
};

/** ส่วนเสริมที่โหลดพลาด (เช่นไฟล์กราฟ) ให้หายไปเฉพาะส่วนนั้น ไม่ใช่ทั้งเว็บกลายเป็นหน้าขาว */
export class HideOnError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** ค่อยๆ แสดงเนื้อหาเมื่อเลื่อนมาถึง (ไม่มี IntersectionObserver = แสดงทันที) */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle');
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    // เนื้อหาที่อยู่ในจออยู่แล้ว (เช่นเปิดลิงก์ #projects) ไม่ต้องซ่อน
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState('hidden');
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setState('shown');
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={cx(className, state === 'hidden' && 'reveal-hidden', state === 'shown' && 'reveal-shown')}>
      {children}
    </div>
  );
}

export function Section({
  id,
  children,
  tone = 'white',
  className,
}: {
  id: string;
  children: ReactNode;
  tone?: 'white' | 'surface';
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cx('py-16 sm:py-24', tone === 'surface' ? 'section-soft bg-surface' : 'bg-white', className)}
      aria-labelledby={`${id}-title`}
    >
      <Reveal className="mx-auto max-w-6xl px-5 sm:px-8">{children}</Reveal>
    </section>
  );
}

const SECTION_INDEX: Record<string, string> = { projects: '01', research: '02', experience: '03', contact: '04' };

export function SectionHeader({ id, title, subtitle, aside }: { id: string; title: string; subtitle?: string; aside?: ReactNode }) {
  const index = SECTION_INDEX[id];
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-2xl">
        <div className="mb-4 flex items-center gap-3" aria-hidden>
          {index && <span className="num text-sm font-semibold text-royal">{index}</span>}
          <span className="h-px w-10 bg-royal/60" />
        </div>
        <h2 id={`${id}-title`} className="text-2xl font-bold tracking-tight text-navy sm:text-3xl">
          {title}
        </h2>
        {subtitle && <p className="mt-3 max-w-[60ch] text-[17px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}

/** แสดงข้อความ: Placeholder จะเป็นป้ายสีเหลืองตอน dev และถูกซ่อนตอนขึ้นเว็บจริง */
export function Txt({ value, className, as: Tag = 'span' }: { value?: string; className?: string; as?: 'span' | 'p' | 'li' }) {
  if (!isShown(value)) return null;
  if (isPlaceholder(value)) {
    return (
      <Tag
        className={cx(
          'rounded border border-dashed border-wip/50 bg-wip-bg px-1.5 py-0.5 text-[0.9em] text-wip',
          className,
        )}
        title="Placeholder: แก้ไขก่อนขึ้นเว็บจริง"
      >
        {value}
      </Tag>
    );
  }
  return <Tag className={className}>{value}</Tag>;
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const { t } = useI18n();
  const done = status === 'done';
  const Icon = done ? CircleCheck : Clock;
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
        done ? 'bg-ok-bg text-ok' : 'bg-wip-bg text-wip',
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {t.projects.status[status]}
    </span>
  );
}

export function CategoryBadge({ category, className }: { category: CategoryId; className?: string }) {
  const { t } = useI18n();
  const Icon = categoryIcon[category];
  return (
    <span className={cx('inline-flex items-center gap-1.5 text-xs font-semibold text-royal', className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden />
      {t.projects.categories[category]}
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center rounded-md border border-line bg-white px-2 py-0.5 text-xs text-ink', className)}>
      {children}
    </span>
  );
}

/** ตรวจว่าไฟล์ใน public/ มีอยู่จริง (ใช้ซ่อนปุ่ม Resume ถ้ายังไม่ได้วางไฟล์) */
const assetChecks = new Map<string, Promise<boolean>>();

/** เช็กไฟล์แต่ละ path แค่ครั้งเดียวต่อการโหลดหน้า แล้วทุกคอมโพเนนต์ใช้ผลร่วมกัน */
function checkAsset(path: string): Promise<boolean> {
  let check = assetChecks.get(path);
  if (!check) {
    check = fetch(asset(path), { method: 'HEAD' })
      .then((r) => {
        const type = r.headers.get('content-type') ?? '';
        // dev server ตอบ index.html (200) แทน 404: ต้องไม่ใช่ text/html
        return r.ok && !type.includes('text/html');
      })
      .catch(() => false);
    assetChecks.set(path, check);
  }
  return check;
}

export function useAssetExists(path: string): boolean {
  const [exists, setExists] = useState(false);
  useEffect(() => {
    let alive = true;
    checkAsset(path).then((ok) => alive && setExists(ok));
    return () => {
      alive = false;
    };
  }, [path]);
  return exists;
}

/** รูปที่ลองโหลดหลายไฟล์ตามลำดับ ไม่มีไฟล์ใดเลย = แสดง fallback */
export function ImageWithFallback({
  sources,
  alt,
  className,
  fallback,
  eager,
}: {
  sources: string[];
  alt: string;
  className?: string;
  fallback: ReactNode;
  eager?: boolean;
}) {
  const valid = sources.filter(Boolean);
  const [index, setIndex] = useState(0);
  if (index >= valid.length) return <>{fallback}</>;
  return (
    <img
      key={valid[index]}
      src={asset(valid[index])}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setIndex((i) => i + 1)}
    />
  );
}

/** ปิดด้วย Esc + ล็อกการเลื่อนหน้า + วน Focus อยู่ใน dialog + คืน Focus เมื่อปิด */
export function useDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    const node = ref.current;
    const focusables = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"]), input, select, textarea',
        ) ?? [],
      ).filter((el) => el.offsetParent !== null);
    (focusables()[0] ?? node)?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    node?.addEventListener('keydown', onKey);
    return () => {
      node?.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  return ref;
}

/* โลโก้แบรนด์ (Lucide v1 ไม่มีไอคอนแบรนด์) */
