import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ImageOff, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useI18n } from '../i18n';
import { ImageWithFallback, useDialog } from './ui';

const MIN = 1;
const MAX = 6;
const STEP = 1.5;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

interface View {
  s: number;
  x: number;
  y: number;
}
const FIT: View = { s: 1, x: 0, y: 0 };

/**
 * ดูภาพเต็มจอ ซูมเข้า-ออกได้: ล้อเมาส์ / จีบสองนิ้ว / ดับเบิลคลิก / ปุ่ม + − / คีย์ + − 0 และลากเพื่อเลื่อนภาพเมื่อซูมอยู่
 * เรนเดอร์ผ่าน portal เพื่อไม่ติด transform ของการ์ดหรือป๊อปอัพที่ครอบอยู่
 */
export function Lightbox({ images, index, onClose, onIndex }: { images: string[]; index: number; onClose: () => void; onIndex: (i: number) => void }) {
  const { t } = useI18n();
  const ref = useDialog(true, onClose);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>(FIT);
  const viewRef = useRef(view);
  viewRef.current = view;
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; view: View; mid: { x: number; y: number } } | null>(null);
  const moved = useRef(false);
  // เริ่มกดที่พื้นหลังหรือบนรูป: ต้องจำตั้งแต่ pointerdown เพราะ setPointerCapture ทำให้ click มี target เป็นฉากหลังเสมอ
  const onBackdrop = useRef(false);

  // เปลี่ยนภาพ = กลับมาพอดีจอ
  useEffect(() => setView(FIT), [index]);

  /** จำกัดการเลื่อนไม่ให้ภาพหลุดออกนอกจอ */
  const bound = useCallback((v: View): View => {
    const stage = stageRef.current;
    const wrap = imgWrapRef.current;
    if (!stage || !wrap) return v;
    const lx = Math.max(0, (wrap.offsetWidth * v.s - stage.clientWidth) / 2);
    const ly = Math.max(0, (wrap.offsetHeight * v.s - stage.clientHeight) / 2);
    return { s: v.s, x: clamp(v.x, -lx, lx), y: clamp(v.y, -ly, ly) };
  }, []);

  /** ซูมไปที่ scale ใหม่ โดยให้จุด (px,py) (พิกัดจากกึ่งกลางเวที) อยู่ที่เดิม */
  const zoomTo = useCallback(
    (next: number, px = 0, py = 0) => {
      const cur = viewRef.current;
      const s = clamp(next, MIN, MAX);
      if (s === MIN) return setView(FIT);
      const k = s / cur.s;
      setView(bound({ s, x: px - (px - cur.x) * k, y: py - (py - cur.y) * k }));
    },
    [bound],
  );

  const centerOf = (clientX: number, clientY: number) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: clientX - (r.left + r.width / 2), y: clientY - (r.top + r.height / 2) };
  };

  // ล้อเมาส์ต้องใช้ listener แบบ non-passive เพื่อกันหน้าเลื่อนตาม
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const p = centerOf(e.clientX, e.clientY);
      zoomTo(viewRef.current.s * Math.exp(-e.deltaY * 0.0018), p.x, p.y);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomTo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && images.length > 1) onIndex((index + 1) % images.length);
      else if (e.key === 'ArrowLeft' && images.length > 1) onIndex((index - 1 + images.length) % images.length);
      else if (e.key === '+' || e.key === '=') zoomTo(viewRef.current.s * STEP);
      else if (e.key === '-' || e.key === '_') zoomTo(viewRef.current.s / STEP);
      else if (e.key === '0') setView(FIT);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, images.length, onIndex, zoomTo]);

  const onPointerDown = (e: React.PointerEvent) => {
    onBackdrop.current = e.target === e.currentTarget;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), view: viewRef.current, mid: centerOf((a.x + b.x) / 2, (a.y + b.y) / 2) };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()];
      const g = gesture.current;
      const s = clamp(g.view.s * (Math.hypot(a.x - b.x, a.y - b.y) / g.dist), MIN, MAX);
      const k = s / g.view.s;
      moved.current = true;
      setView(s === MIN ? FIT : bound({ s, x: g.mid.x - (g.mid.x - g.view.x) * k, y: g.mid.y - (g.mid.y - g.view.y) * k }));
    } else if (pointers.current.size === 1 && viewRef.current.s > 1) {
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      if (Math.abs(dx) + Math.abs(dy) > 0) moved.current = true;
      setView((v) => bound({ ...v, x: v.x + dx, y: v.y + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current = null;
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    if (viewRef.current.s > 1) return setView(FIT);
    const p = centerOf(e.clientX, e.clientY);
    zoomTo(2.5, p.x, p.y);
  };

  const zoomed = view.s > 1.001;
  const btn = 'rounded-full bg-white/10 p-2 text-white transition hover:bg-white/20 aria-disabled:opacity-40 aria-disabled:hover:bg-white/10';

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`${t.story.imageOf} ${index + 1}/${images.length}`}
      tabIndex={-1}
      className="anim-fade-in fixed inset-0 z-[70] bg-navy/95"
    >
      <div
        ref={stageRef}
        className="absolute inset-0 flex items-center justify-center overflow-hidden p-4 pb-16 pt-16 sm:px-16"
        style={{ touchAction: 'none', userSelect: 'none', cursor: zoomed ? 'grab' : 'zoom-in' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        onDragStart={(e) => e.preventDefault()}
        onClick={() => {
          // คลิกพื้นหลังเปล่าตอนยังไม่ซูม = ปิด
          if (onBackdrop.current && !zoomed && !moved.current) onClose();
        }}
      >
        <div
          ref={imgWrapRef}
          className="flex max-h-full max-w-full select-none items-center justify-center"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.s})`, transition: pointers.current.size ? 'none' : 'transform 120ms ease-out' }}
        >
          <ImageWithFallback
            key={images[index]}
            eager
            sources={[images[index]]}
            alt={`${t.story.imageOf} ${index + 1}`}
            className="pointer-events-none max-h-[calc(100vh-8rem)] max-w-full rounded-lg object-contain"
            fallback={<ImageOff className="h-16 w-16 text-white/60" aria-label="image unavailable" />}
          />
        </div>
      </div>

      <button type="button" onClick={onClose} aria-label={t.story.close} className={`${btn} absolute right-4 top-4`}>
        <X className="h-6 w-6" />
      </button>

      <div className="absolute left-4 top-4 flex items-center gap-1.5">
        <button type="button" onClick={() => zoomTo(viewRef.current.s / STEP)} aria-disabled={!zoomed} aria-label={t.story.zoomOut} className={btn}>
          <ZoomOut className="h-5 w-5" />
        </button>
        <span className="num min-w-[3.5rem] text-center text-sm text-white/80" aria-live="polite">
          {Math.round(view.s * 100)}%
        </span>
        <button type="button" onClick={() => zoomTo(viewRef.current.s * STEP)} aria-disabled={view.s >= MAX} aria-label={t.story.zoomIn} className={btn}>
          <ZoomIn className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => setView(FIT)} aria-disabled={!zoomed} aria-label={t.story.zoomReset} className={btn}>
          <Maximize2 className="h-5 w-5" />
        </button>
      </div>

      {images.length > 1 && (
        <>
          <button type="button" aria-label={t.story.prev} onClick={() => onIndex((index - 1 + images.length) % images.length)} className={`${btn} absolute left-3 top-1/2 -translate-y-1/2`}>
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button type="button" aria-label={t.story.next} onClick={() => onIndex((index + 1) % images.length)} className={`${btn} absolute right-3 top-1/2 -translate-y-1/2`}>
            <ChevronRight className="h-6 w-6" />
          </button>
          <p className="num pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-sm text-white/80">
            {index + 1} / {images.length}
          </p>
        </>
      )}
      <p className="pointer-events-none absolute bottom-4 right-4 hidden text-xs text-white/55 sm:block">{t.story.zoomHint}</p>
    </div>,
    document.body,
  );
}
