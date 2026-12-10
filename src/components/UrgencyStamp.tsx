import { LanguageCode, UrgenciaNivel } from '../types';
import { getTranslations } from '../utils/i18n';

interface UrgencyStampProps {
  nivel: UrgenciaNivel;
  lang?: LanguageCode;
  animate?: boolean;
  compact?: boolean;
}

const STAMP_COLORS: Record<UrgenciaNivel, string> = {
  alta: 'text-[#E5533D] border-[#E5533D]',
  media: 'text-[#D99A2B] border-[#D99A2B]',
  baixa: 'text-[#6FA67D] border-[#6FA67D]',
};

export function UrgencyStamp({
  nivel,
  lang = 'pt-PT',
  animate = false,
  compact = false,
}: UrgencyStampProps) {
  const label = getTranslations(lang).stamps[nivel];

  return (
    <span
      className={[
        'relative inline-block shrink-0 select-none border-2 font-sans font-semibold uppercase tracking-[0.15em]',
        'rounded-[3px] stamp-double overflow-hidden',
        STAMP_COLORS[nivel],
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-[12px]',
        animate ? 'animate-stamp-drop' : '-rotate-3',
      ].join(' ')}
      style={animate ? undefined : { transform: 'rotate(-3deg)' }}
      aria-label={label}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 stamp-ink-texture opacity-70"
      />
      <span className="relative z-10">{label}</span>
    </span>
  );
}
