import { useEffect, useState } from 'react';
import { LanguageCode } from '../types';
import { diffDaysFromToday } from '../utils/calendar';
import { getTranslations } from '../utils/i18n';

interface AnimatedCountdownProps {
  iso: string;
  lang: LanguageCode;
  animate: boolean;
}

export function AnimatedCountdown({ iso, lang, animate }: AnimatedCountdownProps) {
  const days = diffDaysFromToday(iso);
  const t = getTranslations(lang).dates;
  const target = days !== null ? Math.abs(days) : 0;

  const [displayCount, setDisplayCount] = useState<number>(() => {
    if (!animate || target <= 1) return target;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return target;
    }
    return 0;
  });

  useEffect(() => {
    if (!animate || target <= 1) {
      setDisplayCount(target);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayCount(target);
      return;
    }

    let rafId = 0;
    const duration = 300;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayCount(Math.round(eased * target));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [animate, target]);

  if (days === null) return null;
  if (days === 0) return <>{t.today}</>;
  if (days === 1) return <>{t.oneDayLeft}</>;
  if (days > 1) return <>{t.daysLeft(displayCount)}</>;
  if (days === -1) return <>{t.oneDayAgo}</>;
  return <>{t.daysAgo(displayCount)}</>;
}
