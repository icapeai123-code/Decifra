import { useEffect, useState } from 'react';
import { LanguageCode } from '../types';
import { getTranslations } from '../utils/i18n';

interface AnalyzingScreenProps {
  lang: LanguageCode;
  pageCount: number;
  onCancel: () => void;
}

const SHEET_LINES = [
  { width: '58%', delay: '0ms' },
  { width: '92%', delay: '180ms' },
  { width: '86%', delay: '360ms' },
  { width: '94%', delay: '540ms' },
  { width: '74%', delay: '720ms' },
  { width: '89%', delay: '900ms' },
  { width: '63%', delay: '1080ms' },
];

export function AnalyzingScreen({ lang, pageCount, onCancel }: AnalyzingScreenProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const t = getTranslations(lang).analyzing;

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % t.phrases.length);
    }, 2200);
    return () => window.clearInterval(interval);
  }, [t.phrases.length]);

  return (
    <div
      className="animate-screen-enter min-h-[60dvh] flex flex-col items-center justify-center py-10 text-center"
      aria-live="polite"
    >
      <div
        className="relative w-44 h-56 bg-[#161411] border border-[#2B2822] rounded-[4px] p-5 flex flex-col justify-between text-left overflow-hidden"
        aria-hidden="true"
      >
        {/* Feixe de luz horizontal que percorre as linhas */}
        <div className="pointer-events-none absolute left-2 right-2 top-3 h-[2px] bg-[#EDE6D6]/75 scan-beam" />

        <div className="space-y-3">
          {SHEET_LINES.map((line, index) => (
            <div
              key={index}
              className="h-[2px] bg-[#EDE6D6]/75 scan-line"
              style={{
                width: line.width,
                animationDelay: line.delay,
              }}
            />
          ))}
        </div>

        <div className="pt-3 border-t border-dashed border-[#2B2822] flex items-center justify-between">
          <span className="block w-14 h-[2px] bg-[#9A927F]/50" />
          <span className="block w-8 h-3 border border-[#2B2822] rounded-[2px]" />
        </div>
      </div>

      <p
        key={phraseIndex}
        className="mt-8 font-serif text-[1.6rem] text-[#EDE6D6] leading-[1.3] animate-phrase-fade"
      >
        {t.phrases[phraseIndex]}
      </p>

      <p className="mt-2 text-[15px] text-[#9A927F]">
        {pageCount > 1 ? t.multiPageHint(pageCount) : t.singlePageHint}
      </p>

      <button
        type="button"
        onClick={onCancel}
        className="mt-8 min-h-[48px] px-4 py-2 text-[15px] text-[#9A927F] underline underline-offset-4 hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
      >
        {t.cancel}
      </button>
    </div>
  );
}
