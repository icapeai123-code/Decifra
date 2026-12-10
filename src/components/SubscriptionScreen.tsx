import { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { LanguageCode, SubscriptionPlanOption } from '../types';
import {
  MODO_TESTE,
  buildStripeCheckoutUrl,
  getStripeLinkForOption,
  isStripeLinkConfigured,
} from '../config/stripe';
import { getTranslations } from '../utils/i18n';
import { LegalDialog } from './LegalDialog';
import { PerforatedDivider } from './PerforatedDivider';

interface SubscriptionScreenProps {
  lang: LanguageCode;
  uid: string;
  userEmail: string | null;
  hasPendingFiles: boolean;
  isPaymentConfirmed: boolean;
  onSimulateTestPayment: (option: SubscriptionPlanOption) => void;
  onContinueAfterActivation: () => void;
  onBack: () => void;
}

interface PlanOptionRow {
  id: SubscriptionPlanOption;
  title: string;
  price: string;
  unit: string;
  note: string;
  tag?: string;
}

export function SubscriptionScreen({
  lang,
  uid,
  userEmail,
  hasPendingFiles,
  isPaymentConfirmed,
  onSimulateTestPayment,
  onContinueAfterActivation,
  onBack,
}: SubscriptionScreenProps) {
  const [chosenOption, setChosenOption] = useState<SubscriptionPlanOption>('anual');
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);
  const t = getTranslations(lang).subscription;

  const options: PlanOptionRow[] = [
    {
      id: 'mensal',
      title: t.monthlyTitle,
      price: t.monthlyPrice,
      unit: t.monthlyUnit,
      note: t.monthlyNote,
    },
    {
      id: 'anual',
      title: t.annualTitle,
      price: t.annualPrice,
      unit: t.annualUnit,
      note: t.annualNote,
      tag: t.annualSavings,
    },
    {
      id: 'avulso',
      title: t.singleTitle,
      price: t.singlePrice,
      unit: t.singleUnit,
      note: t.singleNote,
    },
  ];

  const baseStripeLink = getStripeLinkForOption(chosenOption);
  const stripeReady = isStripeLinkConfigured(baseStripeLink);
  const checkoutUrl = buildStripeCheckoutUrl(baseStripeLink, uid, userEmail);

  if (isPaymentConfirmed) {
    return (
      <div className="animate-screen-enter max-w-xl mx-auto pt-4">
        <div className="bg-[#161411] border border-[#2B2822] rounded-[6px] overflow-hidden">
          <div className="p-7 sm:p-9 text-center">
            <div className="flex justify-center">
              <span
                className="relative inline-block select-none border-2 border-[#6FA67D] text-[#6FA67D] font-sans font-semibold uppercase tracking-[0.15em] text-[13px] px-4 py-1.5 rounded-[3px] stamp-double overflow-hidden animate-stamp-drop"
                aria-label={t.activeStamp}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 stamp-ink-texture opacity-70"
                />
                <span className="relative z-10">{t.activeStamp}</span>
              </span>
            </div>

            <h1 className="mt-6 font-serif text-[2rem] leading-[1.15] text-[#EDE6D6] font-normal">
              {t.activeMessage}
            </h1>
          </div>

          <PerforatedDivider />

          <div className="p-6 sm:px-9 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={onContinueAfterActivation}
              className="w-full sm:w-auto min-w-[220px] min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              {hasPendingFiles ? t.activeContinue : t.back}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-screen-enter max-w-xl mx-auto">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[48px] -ml-2 px-2 inline-flex items-center gap-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        <span>{t.back}</span>
      </button>

      <header className="mt-2 pb-6">
        <h1 className="font-serif text-[2rem] sm:text-[2.25rem] leading-[1.14] text-[#EDE6D6] font-normal">
          {t.title}
        </h1>
        <p className="mt-2.5 text-[17px] text-[#9A927F] leading-[1.5]">
          {t.subtitle}
        </p>
      </header>

      {/* Lista vertical de 3 talões com picotado */}
      <div className="space-y-3.5" role="radiogroup" aria-label={t.title}>
        {options.map((opt, idx) => {
          const isSelected = chosenOption === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => setChosenOption(opt.id)}
              style={{ animationDelay: `${idx * 60}ms` }}
              className={[
                'animate-cascade-item w-full text-left rounded-[6px] bg-[#161411] border overflow-hidden active:scale-[0.99] transition-colors duration-150 cursor-pointer block',
                isSelected
                  ? 'border-[#EDE6D6] ring-1 ring-[#EDE6D6]/70'
                  : 'border-[#2B2822] hover:border-[#9A927F]',
              ].join(' ')}
            >
              <div className="px-5 pt-4 pb-3.5 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-[1.35rem] leading-[1.2] text-[#EDE6D6] font-normal">
                      {opt.title}
                    </span>
                    {opt.tag && (
                      <span className="inline-block border border-[#6FA67D]/60 bg-[#0E0D0B] text-[#6FA67D] text-[12px] font-medium px-2 py-0.5 rounded-[3px] whitespace-nowrap">
                        {opt.tag}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 flex items-baseline gap-2">
                    <span className="font-serif text-[1.85rem] leading-none text-[#EDE6D6] tabular-nums">
                      {opt.price}
                    </span>
                    <span className="text-[14px] text-[#9A927F]">{opt.unit}</span>
                  </p>
                </div>

                {isSelected && (
                  <span
                    key={`stamp-${opt.id}`}
                    className="relative inline-block shrink-0 select-none border-2 border-[#EDE6D6] text-[#EDE6D6] font-sans font-semibold uppercase tracking-[0.15em] text-[11px] px-2.5 py-1 rounded-[3px] stamp-double overflow-hidden animate-stamp-drop mt-0.5"
                    aria-label={t.chosenStamp}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 stamp-ink-texture opacity-65"
                    />
                    <span className="relative z-10">{t.chosenStamp}</span>
                  </span>
                )}
              </div>

              <PerforatedDivider />

              <div className="px-5 py-2.5">
                <p className="text-[14px] text-[#9A927F]">{opt.note}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Benefícios discretos (3 linhas) */}
      <ul className="mt-6 py-5 border-y border-dashed border-[#2B2822] space-y-2.5">
        {t.benefits.map((benefit, index) => (
          <li key={index} className="flex items-start gap-3 text-[16px] text-[#EDE6D6]">
            <Check className="w-5 h-5 text-[#6FA67D] shrink-0 mt-0.5" strokeWidth={1.5} />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      {/* Ação principal */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <p className="text-[13px] text-[#9A927F] text-center">{t.stripeSecurityNote}</p>

        {stripeReady ? (
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium inline-flex items-center justify-center hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150"
          >
            {t.continueBtn}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => setCheckoutNotice(t.checkoutNotConfigured)}
            className="w-full min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium inline-flex items-center justify-center hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
          >
            {t.continueBtn}
          </button>
        )}

        {checkoutNotice && !stripeReady && (
          <p role="status" className="text-[14px] text-[#D99A2B] text-center leading-[1.45]">
            {checkoutNotice}
          </p>
        )}

        {/* BOTÃO TEMPORÁRIO DE TESTE — ativo apenas se MODO_TESTE = true */}
        {MODO_TESTE && (
          <button
            type="button"
            onClick={() => onSimulateTestPayment(chosenOption)}
            className="w-full min-h-[48px] px-5 py-2.5 border border-[#2B2822] bg-[#161411] text-[#EDE6D6] rounded-[6px] text-[15px] hover:border-[#9A927F] active:scale-[0.97] transition-all duration-150 cursor-pointer"
          >
            {t.simulateTestBtn}
          </button>
        )}

        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 py-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] underline underline-offset-4 active:scale-[0.97] transition-colors duration-150 cursor-pointer"
        >
          {t.notNowLink}
        </button>
      </div>

      {/* Rodapé legal */}
      <footer className="mt-6 pt-4 border-t border-[#2B2822]/70 text-center space-y-2">
        <p className="text-[13px] text-[#9A927F] leading-[1.5]">{t.footerVat}</p>
        <div className="flex items-center justify-center gap-5 text-[13px] text-[#9A927F]">
          <button
            type="button"
            onClick={() => setLegalDoc('terms')}
            className="min-h-[40px] px-2 underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {t.termsLink}
          </button>
          <button
            type="button"
            onClick={() => setLegalDoc('privacy')}
            className="min-h-[40px] px-2 underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {t.privacyLink}
          </button>
        </div>
      </footer>

      <LegalDialog lang={lang} doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
