import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Check, Copy, Download, Mail, Send } from 'lucide-react';
import { CONTACT, FILES, PROFILE } from '../config';
import { useI18n } from '../i18n';
import { asset, isPlaceholder, isRealValue, isShown } from '../lib/utils';
import { Section, SectionHeader, Txt, useAssetExists } from './ui';

function Toast({ message, onDone }: { message: string; onDone: () => void }) {
  // เก็บ onDone ไว้ใน ref เพื่อไม่ให้ตัวนับเวลาเริ่มใหม่ทุกครั้งที่หน้า Contact เรนเดอร์
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const id = setTimeout(() => doneRef.current(), 2400);
    return () => clearTimeout(id);
  }, [message]);
  return (
    <div role="status" aria-live="polite" className="anim-fade-up fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-lg bg-navy px-4 py-2.5 text-sm font-medium text-white shadow-lg">
      <span className="inline-flex items-center gap-2">
        <Check className="h-4 w-4 text-emerald-300" aria-hidden />
        {message}
      </span>
    </div>
  );
}

const btn = 'inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-semibold transition-colors';

export function Contact() {
  const { t, lang } = useI18n();
  const [toast, setToast] = useState<string | null>(null);
  const resumeTh = useAssetExists(FILES.resumeTh);
  const resumeEn = useAssetExists(FILES.resumeEn);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT.email);
      setToast(t.contact.copied);
    } catch {
      setToast(t.contact.copyFailed);
    }
  };

  const showEmail = isShown(CONTACT.email);
  const emailReal = isRealValue(CONTACT.email);

  return (
    <>
      <Section id="contact" tone="surface">
        <SectionHeader id="contact" title={t.contact.title} subtitle={t.contact.subtitle} />
        <div className="no-print flex flex-wrap gap-3">
          {emailReal && (
            <a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(t.contact.mailSubject)}`} className={`${btn} border-royal bg-royal text-white hover:bg-navy`}>
              <Send className="h-4 w-4" aria-hidden />
              {t.contact.sendEmail}
            </a>
          )}
          {showEmail && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-white py-1.5 pl-4 pr-1.5">
              <Mail className="h-4 w-4 text-muted" aria-hidden />
              {emailReal ? <a href={`mailto:${CONTACT.email}`} className="num text-sm text-navy hover:text-royal">{CONTACT.email}</a> : <Txt value={CONTACT.email} className="text-sm" />}
              <button type="button" onClick={copyEmail} disabled={isPlaceholder(CONTACT.email)} className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-sm font-semibold text-navy hover:border-royal hover:text-royal disabled:opacity-50">
                <Copy className="h-4 w-4" aria-hidden />
                {t.contact.copyEmail}
              </button>
            </div>
          )}
          {resumeTh && (
            <a href={asset(FILES.resumeTh)} target="_blank" rel="noopener" className={`${btn} border-royal bg-white text-royal hover:bg-tint`}>
              <Download className="h-4 w-4" aria-hidden />
              {t.contact.resumeTh}
            </a>
          )}
          {resumeEn && (
            <a href={asset(FILES.resumeEn)} target="_blank" rel="noopener" className={`${btn} border-royal bg-white text-royal hover:bg-tint`}>
              <Download className="h-4 w-4" aria-hidden />
              {t.contact.resumeEn}
            </a>
          )}
        </div>

        {/* แสดงเฉพาะตอนสั่งพิมพ์ */}
        <div className="hidden text-sm print:block">
          {emailReal && <p>Email: {CONTACT.email}</p>}
        </div>
      </Section>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:pl-8 sm:pr-20 xl:pr-8">
          <div>
            <p className="font-semibold text-navy">
              © {lang === 'th' ? 2569 : 2026} {lang === 'th' ? `${PROFILE.nameTh} · ${PROFILE.logoName}` : PROFILE.nameEn}
            </p>
            <p className="mt-1">{t.footer.note}</p>
            <p className="mt-1 text-xs">{t.footer.updated}</p>
          </div>
          <a href="#overview" className="no-print inline-flex items-center gap-1.5 self-start rounded-lg border border-line px-3 py-2 font-medium text-navy hover:border-royal hover:text-royal sm:self-auto">
            <ArrowUp className="h-4 w-4" aria-hidden />
            {t.contact.backToTop}
          </a>
        </div>
      </footer>

      <BackToTop />
      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </>
  );
}

function BackToTop() {
  const { t } = useI18n();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  if (!show) return null;
  return (
    <a
      href="#overview"
      aria-label={t.contact.backToTop}
      className="no-print anim-fade-in fixed bottom-5 right-5 z-30 rounded-full bg-navy p-3 text-white shadow-lg transition hover:bg-royal"
    >
      <ArrowUp className="h-5 w-5" />
    </a>
  );
}
