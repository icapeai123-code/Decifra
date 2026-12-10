import { useRef } from 'react';
import { Camera, FileUp, ChevronRight, WifiOff, AlertCircle, X } from 'lucide-react';
import { AccountBillingState, LanguageCode, SavedDocument, StagedFile } from '../types';
import { FREE_ANALYSES_LIMIT } from '../config/stripe';
import { formatShortDatePt } from '../utils/calendar';
import { getTranslations } from '../utils/i18n';

interface HomeScreenProps {
  lang: LanguageCode;
  billing: AccountBillingState;
  recentDocs: SavedDocument[];
  queuedOfflineFiles: StagedFile[];
  isOnline: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  onFilesPicked: (files: FileList) => void;
  onOpenDocument: (doc: SavedDocument) => void;
  onOpenArchive: () => void;
  onRetryQueuedOffline: () => void;
  onClearQueuedOffline: () => void;
}

export function HomeScreen({
  lang,
  billing,
  recentDocs,
  queuedOfflineFiles,
  isOnline,
  errorMessage,
  onDismissError,
  onFilesPicked,
  onOpenDocument,
  onOpenArchive,
  onRetryQueuedOffline,
  onClearQueuedOffline,
}: HomeScreenProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = getTranslations(lang);

  const freeRemaining = Math.max(0, FREE_ANALYSES_LIMIT - billing.analisesUsadas);
  const statusLine = billing.assinatura.ativa
    ? t.home.planActive
    : freeRemaining === 1
      ? t.home.freeStatusOne
      : freeRemaining > 1
        ? t.home.freeStatusCount(freeRemaining)
        : billing.creditos > 0
          ? t.home.creditStatus(billing.creditos)
          : t.home.freeStatusCount(0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesPicked(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="animate-screen-enter">
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="sr-only"
        aria-label={t.home.takePhoto}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        onChange={handleInputChange}
        className="sr-only"
        aria-label={t.home.uploadFile}
      />

      <div className="lg:grid lg:grid-cols-12 lg:gap-12 lg:items-start">
        <section className="lg:col-span-7 pb-8 lg:pb-0">
          <h1 className="font-serif text-[2.1rem] sm:text-[2.6rem] lg:text-[3rem] leading-[1.1] tracking-[-0.015em] text-[#EDE6D6] font-normal">
            {t.home.headline}
          </h1>

          <p className="mt-4 text-[17px] sm:text-[18px] leading-[1.55] text-[#9A927F] max-w-[34rem]">
            {t.home.subtitle}
          </p>

          {queuedOfflineFiles.length > 0 && (
            <div
              role="status"
              className="mt-6 border border-[#2B2822] bg-[#161411] rounded-[6px] p-4"
            >
              <div className="flex items-start gap-3">
                <WifiOff className="w-5 h-5 text-[#D99A2B] shrink-0 mt-0.5" strokeWidth={1.5} />
                <div className="min-w-0 flex-1">
                  <p className="text-[16px] font-medium text-[#EDE6D6]">
                    {queuedOfflineFiles.length === 1
                      ? t.home.offlineSinglePage
                      : t.home.offlineMultiPages(queuedOfflineFiles.length)}
                  </p>
                  <p className="text-[15px] text-[#9A927F] mt-1">
                    {isOnline ? t.home.offlineReadyHint : t.home.offlineWaitingHint}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onRetryQueuedOffline}
                      className="min-h-[48px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] text-[15px] font-medium rounded-[6px] hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 whitespace-nowrap cursor-pointer"
                    >
                      {t.home.analyzeNow}
                    </button>
                    <button
                      type="button"
                      onClick={onClearQueuedOffline}
                      className="min-h-[48px] px-3 py-2 text-[15px] text-[#9A927F] underline underline-offset-4 hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 whitespace-nowrap cursor-pointer"
                    >
                      {t.home.discard}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {errorMessage && queuedOfflineFiles.length === 0 && (
            <div
              role="alert"
              className="mt-6 border border-[#E5533D]/50 bg-[#161411] rounded-[6px] px-4 py-3 flex items-start justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertCircle className="w-4 h-4 text-[#E5533D] shrink-0 mt-1" strokeWidth={1.5} />
                <p className="text-[15px] text-[#EDE6D6]">{errorMessage}</p>
              </div>
              <button
                type="button"
                onClick={onDismissError}
                aria-label={t.subscription.closeModal}
                className="min-w-[36px] min-h-[36px] -mr-1.5 -my-1 flex items-center justify-center text-[#9A927F] hover:text-[#EDE6D6] cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          )}

          <div className="mt-8 flex flex-col items-start gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="w-full sm:w-auto min-w-[240px] min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium inline-flex items-center justify-center gap-3 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <Camera className="w-5 h-5 shrink-0" strokeWidth={1.5} />
              <span className="whitespace-nowrap">{t.home.takePhoto}</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-1 py-2 text-[16px] text-[#EDE6D6] underline decoration-[#2B2822] hover:decoration-[#EDE6D6] underline-offset-4 inline-flex items-center gap-2 active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <FileUp className="w-4 h-4 text-[#9A927F]" strokeWidth={1.5} />
              <span className="whitespace-nowrap">{t.home.uploadFile}</span>
            </button>
          </div>

          <p className="mt-3 text-[14px] text-[#9A927F]">{t.home.trustLine}</p>
          <p className="mt-1.5 text-[13px] text-[#9A927F]/85 tabular-nums">
            {statusLine}
          </p>
        </section>

        <aside className="lg:col-span-5 border-t border-dashed lg:border-t-0 lg:border-l border-[#2B2822]/80 pt-7 lg:pt-0 lg:pl-10">
          {recentDocs.length > 0 ? (
            <div>
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#2B2822]/70">
                <h2 className="font-serif text-[1.25rem] text-[#EDE6D6] font-normal">
                  {t.home.recentTitle}
                </h2>
                <button
                  type="button"
                  onClick={onOpenArchive}
                  className="min-h-[48px] -my-2 px-1 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] underline underline-offset-4 whitespace-nowrap active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {t.home.viewArchive}
                </button>
              </div>

              <ul className="divide-y divide-[#2B2822]/60">
                {recentDocs.slice(0, 3).map((doc, idx) => (
                  <li
                    key={doc.id}
                    className="animate-cascade-item"
                    style={{ animationDelay: `${idx * 55}ms` }}
                  >
                    <button
                      type="button"
                      onClick={() => onOpenDocument(doc)}
                      className="w-full min-h-[64px] py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#161411] -mx-2 px-2 rounded-[4px] active:scale-[0.98] transition-all duration-150 cursor-pointer group"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[16px] font-medium text-[#EDE6D6] truncate">
                          {doc.titulo_curto}
                        </p>
                        <p className="text-[14px] text-[#9A927F] mt-0.5 truncate">
                          <span>{t.tipos[doc.tipo]}</span>
                          {doc.remetente && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span>{doc.remetente}</span>
                            </>
                          )}
                          <span aria-hidden="true"> · </span>
                          <span className="tabular-nums">
                            {doc.prazo.data
                              ? t.home.untilDate(formatShortDatePt(doc.prazo.data, lang))
                              : t.home.noDeadline}
                          </span>
                        </p>
                      </div>
                      <ChevronRight
                        className="w-4 h-4 text-[#9A927F] group-hover:text-[#EDE6D6] shrink-0 transition-colors"
                        strokeWidth={1.5}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="pt-1">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]">
                {t.home.howItWorksTitle}
              </h2>
              <ol className="mt-5">
                {[t.home.step1, t.home.step2, t.home.step3].map((stepText, idx, arr) => (
                  <li key={idx} className="flex gap-4">
                    <div className="flex flex-col items-center shrink-0 w-6">
                      <span className="font-serif text-[1.45rem] leading-none text-[#EDE6D6] tabular-nums">
                        {idx + 1}
                      </span>
                      {idx < arr.length - 1 && (
                        <span className="w-[1px] flex-1 bg-[#2B2822] my-2" aria-hidden="true" />
                      )}
                    </div>
                    <p
                      className={[
                        'text-[16px] text-[#EDE6D6]/85 leading-[1.5]',
                        idx < arr.length - 1 ? 'pb-5' : 'pb-0',
                      ].join(' ')}
                    >
                      {stepText}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
