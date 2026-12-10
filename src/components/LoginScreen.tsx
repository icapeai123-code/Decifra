import { useState } from 'react';
import { LanguageCode } from '../types';
import { getTranslations } from '../utils/i18n';
import { LegalDialog } from './LegalDialog';

interface LoginScreenProps {
  lang: LanguageCode;
  isSigningIn: boolean;
  errorMessage: string | null;
  onSignIn: () => void;
}

export function LoginScreen({
  lang,
  isSigningIn,
  errorMessage,
  onSignIn,
}: LoginScreenProps) {
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const allT = getTranslations(lang);
  const t = allT.login;
  const tSub = allT.subscription;

  return (
    <div className="min-h-dvh flex items-center justify-center px-6 py-12 bg-[#0E0D0B] text-[#EDE6D6]">
      <div className="w-full max-w-sm text-center animate-screen-enter">
        <h1 className="font-serif text-[2.75rem] leading-[1.08] tracking-[-0.02em] text-[#EDE6D6] font-normal">
          Decifra
        </h1>

        <p className="mt-4 text-[17px] leading-[1.55] text-[#9A927F]">
          {t.tagline}
        </p>

        <div className="mt-9">
          <button
            type="button"
            onClick={onSignIn}
            disabled={isSigningIn}
            className="w-full min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium inline-flex items-center justify-center gap-3 hover:bg-[#DFD7C4] active:scale-[0.97] disabled:opacity-60 transition-all duration-150 cursor-pointer"
          >
            <svg
              aria-hidden="true"
              className="w-5 h-5 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path
                d="M21.35 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.25a4.49 4.49 0 0 1-1.95 2.95v2.45h3.15c1.85-1.7 2.9-4.21 2.9-7.26Z"
                fill="currentColor"
              />
              <path
                d="M12 21.75c2.63 0 4.84-.87 6.45-2.36l-3.15-2.45c-.87.59-1.99.94-3.3.94-2.54 0-4.69-1.71-5.46-4.02H3.29v2.53A9.74 9.74 0 0 0 12 21.75Z"
                fill="currentColor"
                opacity="0.82"
              />
              <path
                d="M6.54 13.86a5.86 5.86 0 0 1 0-3.72V7.61H3.29a9.75 9.75 0 0 0 0 8.78l3.25-2.53Z"
                fill="currentColor"
                opacity="0.65"
              />
              <path
                d="M12 6.12c1.43 0 2.71.49 3.72 1.46l2.79-2.79C16.83 3.22 14.62 2.25 12 2.25a9.74 9.74 0 0 0-8.71 5.36l3.25 2.53c.77-2.31 2.92-4.02 5.46-4.02Z"
                fill="currentColor"
                opacity="0.9"
              />
            </svg>
            <span className="whitespace-nowrap">{t.continueWithGoogle}</span>
          </button>
        </div>

        {errorMessage && (
          <p role="alert" className="mt-4 text-[14px] text-[#E5533D]">
            {errorMessage}
          </p>
        )}

        <div className="mt-8 flex items-center justify-center gap-4 text-[13px] text-[#9A927F]">
          <button
            type="button"
            onClick={() => setLegalDoc('terms')}
            className="min-h-[40px] px-2 underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {tSub.termsLink}
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setLegalDoc('privacy')}
            className="min-h-[40px] px-2 underline underline-offset-4 hover:text-[#EDE6D6] cursor-pointer"
          >
            {tSub.privacyLink}
          </button>
        </div>
      </div>

      <LegalDialog lang={lang} doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
