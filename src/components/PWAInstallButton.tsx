import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { LanguageCode } from '../types';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { getTranslations } from '../utils/i18n';

interface PWAInstallButtonProps {
  lang: LanguageCode;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const t = getTranslations(lang).settings;

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-install">
        <h2 id="sec-install" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.installTitle}
        </h2>
        <p className="mt-1.5 text-[15px] text-[#9A927F]">{t.installHint}</p>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => void install()}
            className="min-h-[48px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.installBtn}</span>
          </button>
        </div>
      </section>
    );
  }

  if (isIOS) {
    return (
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-install">
        <h2 id="sec-install" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.installTitle}
        </h2>
        <p className="mt-1.5 text-[15px] text-[#9A927F]">{t.installHint}</p>
        <div className="mt-4">
          <button
            type="button"
            onClick={() => setShowIOSGuide(true)}
            className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#161411] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.installIosBtn}</span>
          </button>
        </div>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 bg-[#0E0D0B]/85 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          >
            <div className="w-full max-w-sm bg-[#161411] border border-[#2B2822] rounded-[6px] p-6 space-y-4 animate-screen-enter">
              <div className="flex items-start justify-between gap-4 pb-3 border-b border-dashed border-[#2B2822]">
                <h3
                  id="ios-install-title"
                  className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal"
                >
                  {t.installIosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={t.installClose}
                  className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 inline-flex items-center justify-center text-[#9A927F] hover:text-[#EDE6D6] cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </div>
              <ol className="space-y-2.5 text-[15px] leading-[1.55] text-[#EDE6D6]/90 list-decimal list-inside">
                <li>{t.installIosStep1}</li>
                <li>{t.installIosStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] px-5 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium hover:bg-[#DFD7C4] cursor-pointer"
              >
                {t.installClose}
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  return null;
}
