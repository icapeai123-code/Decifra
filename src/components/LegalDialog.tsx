import { X } from 'lucide-react';
import { LanguageCode } from '../types';
import { SUPPORT_EMAIL } from '../config/stripe';
import { getTranslations } from '../utils/i18n';

interface LegalDialogProps {
  lang: LanguageCode;
  doc: 'terms' | 'privacy' | null;
  onClose: () => void;
}

export function LegalDialog({ lang, doc, onClose }: LegalDialogProps) {
  if (!doc) return null;

  const t = getTranslations(lang).subscription;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-dialog-title"
      className="fixed inset-0 z-50 bg-[#0E0D0B]/85 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
    >
      <div className="w-full max-w-lg bg-[#161411] border border-[#2B2822] rounded-[6px] p-6 space-y-4 animate-screen-enter">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-dashed border-[#2B2822]">
          <h2
            id="legal-dialog-title"
            className="font-serif text-[1.45rem] text-[#EDE6D6] font-normal"
          >
            {doc === 'terms' ? t.termsTitle : t.privacyTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModal}
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center text-[#9A927F] hover:text-[#EDE6D6] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-3 text-[15px] leading-[1.6] text-[#EDE6D6]/90">
          {(doc === 'terms' ? t.termsBody : t.privacyBody).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
          <p className="pt-1 text-[14px] text-[#9A927F]">
            {t.supportContactLabel}:{' '}
            <a
              href={`mailto:${SUPPORT_EMAIL}`}
              className="text-[#EDE6D6] underline underline-offset-4"
            >
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium hover:bg-[#DFD7C4] cursor-pointer"
          >
            {t.closeModal}
          </button>
        </div>
      </div>
    </div>
  );
}
