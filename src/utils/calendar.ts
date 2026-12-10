import { LanguageCode, SavedDocument } from '../types';
import { getIntlLocale, getTranslations } from './i18n';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDateLocal(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function diffDaysFromToday(iso: string): number | null {
  const target = parseIsoDateLocal(iso);
  if (!target) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatLongDatePt(iso: string, lang: LanguageCode = 'pt-PT'): string {
  const date = parseIsoDateLocal(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDatePt(iso: string, lang: LanguageCode = 'pt-PT'): string {
  const date = parseIsoDateLocal(iso);
  if (!date) return iso;
  return new Intl.DateTimeFormat(getIntlLocale(lang), {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function formatCountdownPt(iso: string, lang: LanguageCode = 'pt-PT'): string {
  const days = diffDaysFromToday(iso);
  if (days === null) return '';
  const d = getTranslations(lang).dates;
  if (days === 0) return d.today;
  if (days === 1) return d.oneDayLeft;
  if (days > 1) return d.daysLeft(days);
  if (days === -1) return d.oneDayAgo;
  return d.daysAgo(Math.abs(days));
}

export function formatCurrencyPt(
  amount: number,
  currency = 'EUR',
  lang: LanguageCode = 'pt-PT'
): string {
  try {
    return new Intl.NumberFormat(getIntlLocale(lang), {
      style: 'currency',
      currency: currency || 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function formatIcsDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

export function downloadDeadlineIcs(doc: SavedDocument): void {
  if (!doc.prazo.data) return;
  const startDate = parseIsoDateLocal(doc.prazo.data);
  if (!startDate) return;

  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + 1);

  const nowStamp = new Date()
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');

  const summary = doc.remetente
    ? `Prazo: ${doc.titulo_curto} (${doc.remetente})`
    : `Prazo: ${doc.titulo_curto}`;

  const descParts = [
    ...doc.resumo,
    doc.prazo.descricao ? `Prazo: ${doc.prazo.descricao}` : '',
    doc.valor.montante !== null
      ? `Valor: ${formatCurrencyPt(doc.valor.montante, doc.valor.moeda)}`
      : '',
  ].filter(Boolean);

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Decifra//Prazo Documento//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:decifra-${doc.id}@decifra.app`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART;VALUE=DATE:${formatIcsDate(startDate)}`,
    `DTEND;VALUE=DATE:${formatIcsDate(endDate)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Faltam 7 dias para o prazo do documento',
    'TRIGGER:-P7D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Faltam 2 dias para o prazo do documento',
    'TRIGGER:-P2D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], {
    type: 'text/calendar;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `prazo-${doc.prazo.data}.ics`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
