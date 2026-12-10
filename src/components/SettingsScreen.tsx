import { useState } from 'react';
import { Trash2, Check, CreditCard, LogOut, ExternalLink, RefreshCw } from 'lucide-react';
import type { User } from 'firebase/auth';
import { AccountBillingState, LanguageCode, UserSettings } from '../types';
import {
  FREE_ANALYSES_LIMIT,
  STRIPE_PORTAL_LINK,
  SUPPORT_EMAIL,
  isStripeLinkConfigured,
} from '../config/stripe';
import { LANGUAGE_OPTIONS } from '../utils/storage';
import { detectRegionalLanguage, getIntlLocale, getTranslations } from '../utils/i18n';
import { LegalDialog } from './LegalDialog';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsScreenProps {
  settings: UserSettings;
  billing: AccountBillingState;
  documentCount: number;
  authUser: User;
  isSyncing: boolean;
  syncError: string | null;
  isRestoringPurchase: boolean;
  restoreFeedback: { kind: 'success' | 'neutral' | 'error'; text: string } | null;
  onChangeLanguage: (language: LanguageCode, mode: 'auto' | 'manual') => void;
  onSignOut: () => void;
  onClearAllData: () => void;
  onOpenSubscription: () => void;
  onRestorePurchase: () => void;
}

function formatRenewalDate(isoDate: string | null, lang: LanguageCode): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function SettingsScreen({
  settings,
  billing,
  documentCount,
  authUser,
  isSyncing,
  syncError,
  isRestoringPurchase,
  restoreFeedback,
  onChangeLanguage,
  onSignOut,
  onClearAllData,
  onOpenSubscription,
  onRestorePurchase,
}: SettingsScreenProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedMessage, setClearedMessage] = useState(false);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [portalNotice, setPortalNotice] = useState(false);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const allT = getTranslations(settings.language);
  const t = allT.settings;
  const tSub = allT.subscription;
  const portalReady = isStripeLinkConfigured(STRIPE_PORTAL_LINK);

  const detectedCode = detectRegionalLanguage();
  const detectedNative =
    LANGUAGE_OPTIONS.find((l) => l.code === detectedCode)?.native ?? detectedCode;

  const handleConfirmClear = () => {
    onClearAllData();
    setConfirmClear(false);
    setClearedMessage(true);
    window.setTimeout(() => setClearedMessage(false), 3000);
  };

  const freeRemaining = Math.max(0, FREE_ANALYSES_LIMIT - billing.analisesUsadas);
  const renewalFormatted = formatRenewalDate(billing.assinatura.validaAte, settings.language);
  const displayName = authUser.displayName || authUser.email || 'Conta Google';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'D';

  const planStatusText = billing.assinatura.ativa
    ? billing.assinatura.plano === 'anual'
      ? t.planStatusAnnual
      : billing.assinatura.plano === 'avulso'
        ? t.planStatusSingle
        : t.planStatusMonthly
    : billing.creditos > 0
      ? t.planCreditsLine(billing.creditos)
      : t.planStatusFree(freeRemaining);

  return (
    <div className="animate-screen-enter max-w-2xl">
      <header className="pb-5 border-b border-dashed border-[#2B2822]">
        <h1 className="font-serif text-[2rem] leading-[1.15] text-[#EDE6D6] font-normal">
          {t.title}
        </h1>
        <p className="mt-1.5 text-[16px] text-[#9A927F]">{t.subtitle}</p>
      </header>

      {/* Conta Google autenticada */}
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-sync">
        <h2 id="sec-sync" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.syncTitle}
        </h2>

        <div className="mt-4 bg-[#161411] border border-[#2B2822] rounded-[6px] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {authUser.photoURL && !photoFailed ? (
              <img
                src={authUser.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                onError={() => setPhotoFailed(true)}
                className="w-11 h-11 rounded-[6px] object-cover border border-[#2B2822] shrink-0"
              />
            ) : (
              <div
                aria-hidden="true"
                className="w-11 h-11 rounded-[6px] border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] font-serif text-[1.25rem] flex items-center justify-center shrink-0"
              >
                {initial}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[16px] font-medium text-[#EDE6D6] truncate">
                {displayName}
              </p>
              {authUser.email && (
                <p className="text-[14px] text-[#9A927F] truncate">{authUser.email}</p>
              )}
              {isSyncing && <p className="text-[13px] text-[#9A927F] mt-0.5">{t.syncingNow}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center justify-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.signOut}</span>
          </button>
        </div>

        {syncError && <p className="mt-2 text-[14px] text-[#E5533D]">{syncError}</p>}
      </section>

      {/* Idioma automático da região / manual */}
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-lang">
        <label
          htmlFor="language-select"
          id="sec-lang"
          className="block font-serif text-[1.35rem] text-[#EDE6D6] font-normal"
        >
          {t.languageTitle}
        </label>
        <p className="mt-1 text-[15px] text-[#9A927F]">{t.languageHint}</p>
        <p className="mt-1 text-[14px] text-[#9A927F]">{t.regionDetected(detectedNative)}</p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            id="language-select"
            value={settings.language}
            onChange={(e) => onChangeLanguage(e.target.value as LanguageCode, 'manual')}
            className="w-full sm:w-80 min-h-[48px] bg-[#161411] border border-[#2B2822] focus:border-[#EDE6D6] rounded-[6px] px-3.5 text-[17px] text-[#EDE6D6]"
          >
            {LANGUAGE_OPTIONS.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.native} — {lang.label}
              </option>
            ))}
          </select>

          {settings.languageMode === 'manual' && (
            <button
              type="button"
              onClick={() => onChangeLanguage(detectedCode, 'auto')}
              className="min-h-[48px] px-3.5 py-2 border border-[#2B2822] bg-[#161411] text-[#EDE6D6] rounded-[6px] text-[15px] hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              {t.useRegionAuto}
            </button>
          )}
        </div>
      </section>

      {/* Secção Plano */}
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-plan">
        <h2 id="sec-plan" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.planTitle}
        </h2>

        <div className="mt-3 bg-[#161411] border border-[#2B2822] rounded-[6px] p-4 space-y-3">
          <div>
            <p className="text-[16px] font-medium text-[#EDE6D6]">{planStatusText}</p>
            {billing.assinatura.ativa && renewalFormatted && (
              <p className="mt-1 text-[14px] text-[#9A927F]">
                {t.planRenewalDate(renewalFormatted)}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {portalReady ? (
              <a
                href={STRIPE_PORTAL_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.manageSubscription}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => setPortalNotice((prev) => !prev)}
                className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.manageSubscription}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onRestorePurchase}
              disabled={isRestoringPurchase}
              className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center gap-2 hover:border-[#EDE6D6] disabled:opacity-60 active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <RefreshCw
                className={['w-4 h-4', isRestoringPurchase ? 'animate-spin' : ''].join(' ')}
                strokeWidth={1.5}
              />
              <span>
                {isRestoringPurchase ? t.restoringPurchase : t.restorePurchase}
              </span>
            </button>

            {!billing.assinatura.ativa && (
              <button
                type="button"
                onClick={onOpenSubscription}
                className="min-h-[48px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.viewSubscription}</span>
              </button>
            )}
          </div>

          {portalNotice && !portalReady && (
            <p role="status" className="text-[14px] text-[#D99A2B]">
              {t.portalNotConfigured}
            </p>
          )}

          {restoreFeedback && (
            <p
              role="status"
              className={[
                'text-[14px]',
                restoreFeedback.kind === 'success'
                  ? 'text-[#6FA67D]'
                  : restoreFeedback.kind === 'error'
                    ? 'text-[#E5533D]'
                    : 'text-[#9A927F]',
              ].join(' ')}
            >
              {restoreFeedback.text}
            </p>
          )}
        </div>
      </section>

      {/* Instalar aplicação (mostra apenas quando instalável e não em modo standalone) */}
      <PWAInstallButton lang={settings.language} />

      {/* Privacidade e Termos */}
      <section className="py-6 border-b border-dashed border-[#2B2822]" aria-labelledby="sec-privacy">
        <h2 id="sec-privacy" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.privacyTitle}
        </h2>
        <p className="mt-2 text-[16px] leading-[1.55] text-[#9A927F]">
          {t.privacyBody(documentCount)}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#9A927F]">
          <button
            type="button"
            onClick={() => setLegalDoc('terms')}
            className="min-h-[40px] underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {tSub.termsLink}
          </button>
          <button
            type="button"
            onClick={() => setLegalDoc('privacy')}
            className="min-h-[40px] underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {tSub.privacyLink}
          </button>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="min-h-[40px] inline-flex items-center underline underline-offset-4 hover:text-[#EDE6D6]"
          >
            {tSub.supportContactLabel}: {SUPPORT_EMAIL}
          </a>
        </div>
      </section>

      {/* Apagar todos os dados */}
      <section className="py-6" aria-labelledby="sec-clear">
        <h2 id="sec-clear" className="font-serif text-[1.35rem] text-[#EDE6D6] font-normal">
          {t.clearTitle}
        </h2>
        <p className="mt-1.5 text-[15px] text-[#9A927F]">{t.clearHint}</p>

        {clearedMessage && (
          <p
            role="status"
            className="mt-3 text-[15px] text-[#6FA67D] inline-flex items-center gap-2"
          >
            <Check className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.clearedConfirmMsg}</span>
          </p>
        )}

        <div className="mt-4">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[48px] px-4 py-2 border border-[#E5533D] text-[#E5533D] bg-[#161411] rounded-[6px] text-[16px] font-medium inline-flex items-center gap-2 hover:bg-[#E5533D] hover:text-[#0E0D0B] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.clearButton}</span>
            </button>
          ) : (
            <div className="bg-[#161411] border border-[#E5533D] rounded-[6px] p-4 space-y-3">
              <p className="text-[16px] text-[#EDE6D6]">{t.clearPrompt}</p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="min-h-[48px] px-4 py-2 bg-[#E5533D] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {t.clearYes}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[48px] px-4 py-2 border border-[#2B2822] text-[#EDE6D6] rounded-[6px] text-[15px] active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <LegalDialog
        lang={settings.language}
        doc={legalDoc}
        onClose={() => setLegalDoc(null)}
      />
    </div>
  );
}
