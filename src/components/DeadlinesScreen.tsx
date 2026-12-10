import { useMemo } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { LanguageCode, SavedDocument } from '../types';
import {
  diffDaysFromToday,
  formatCountdownPt,
  formatLongDatePt,
} from '../utils/calendar';
import { getTranslations } from '../utils/i18n';

interface DeadlinesScreenProps {
  lang: LanguageCode;
  documents: SavedDocument[];
  onOpenDocument: (doc: SavedDocument) => void;
  onToggleTratado: (id: string) => void;
}

interface DeadlineGroup {
  title: string;
  items: SavedDocument[];
}

export function DeadlinesScreen({
  lang,
  documents,
  onOpenDocument,
  onToggleTratado,
}: DeadlinesScreenProps) {
  const allT = getTranslations(lang);
  const t = allT.deadlines;

  const groups = useMemo<DeadlineGroup[]>(() => {
    const withDeadlines = documents
      .filter((doc) => Boolean(doc.prazo.data))
      .sort((a, b) => (a.prazo.data ?? '').localeCompare(b.prazo.data ?? ''));

    const thisWeek: SavedDocument[] = [];
    const thisMonth: SavedDocument[] = [];
    const later: SavedDocument[] = [];

    for (const doc of withDeadlines) {
      const days = doc.prazo.data ? diffDaysFromToday(doc.prazo.data) : null;
      if (days === null || days <= 7) {
        thisWeek.push(doc);
      } else if (days <= 30) {
        thisMonth.push(doc);
      } else {
        later.push(doc);
      }
    }

    return [
      { title: t.thisWeek, items: thisWeek },
      { title: t.thisMonth, items: thisMonth },
      { title: t.later, items: later },
    ].filter((g) => g.items.length > 0);
  }, [documents, t.thisWeek, t.thisMonth, t.later]);

  return (
    <div className="animate-screen-enter">
      <header className="pb-5 border-b border-[#2B2822]/70">
        <h1 className="font-serif text-[2rem] leading-[1.15] text-[#EDE6D6] font-normal">
          {t.title}
        </h1>
        <p className="mt-1.5 text-[16px] text-[#9A927F]">{t.subtitle}</p>
      </header>

      {groups.length === 0 ? (
        <div className="py-14 text-center">
          <p className="font-serif text-[1.35rem] text-[#EDE6D6]">{t.emptyTitle}</p>
          <p className="mt-2 text-[15px] text-[#9A927F]">{t.emptyHint}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {groups.map((group) => (
            <section key={group.title} className="pt-6">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F] pb-3 border-b border-[#2B2822]/70">
                {group.title}
              </h2>

              <ul className="divide-y divide-[#2B2822]/60">
                {group.items.map((doc, idx) => {
                  const iso = doc.prazo.data ?? '';
                  const days = diffDaysFromToday(iso);
                  const isUrgent = days !== null && days <= 7 && !doc.tratado;

                  return (
                    <li
                      key={doc.id}
                      className="py-4 flex items-start gap-3 animate-cascade-item"
                      style={{ animationDelay: `${Math.min(idx, 10) * 40}ms` }}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTratado(doc.id)}
                        aria-pressed={doc.tratado}
                        aria-label={`${t.handled}: ${doc.titulo_curto}`}
                        className="min-h-[48px] min-w-[48px] -ml-2 flex items-center justify-center shrink-0 active:scale-[0.93] transition-transform duration-150 cursor-pointer"
                      >
                        <span
                          className={[
                            'w-6 h-6 rounded-[4px] border flex items-center justify-center transition-colors duration-150',
                            doc.tratado
                              ? 'bg-[#6FA67D] border-[#6FA67D] text-[#0E0D0B]'
                              : 'bg-[#161411] border-[#9A927F]',
                          ].join(' ')}
                        >
                          {doc.tratado && <Check className="w-4 h-4" strokeWidth={2} />}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenDocument(doc)}
                        className="min-h-[48px] flex-1 text-left flex items-start justify-between gap-3 active:scale-[0.99] transition-transform duration-150 cursor-pointer group"
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={[
                              'font-serif text-[1.2rem] leading-[1.25] group-hover:underline underline-offset-4',
                              doc.tratado ? 'strike-animated text-[#9A927F]' : 'text-[#EDE6D6]',
                            ].join(' ')}
                          >
                            {doc.titulo_curto}
                          </p>
                          <p
                            className={[
                              'mt-1 text-[15px] tabular-nums',
                              doc.tratado
                                ? 'strike-animated text-[#9A927F]'
                                : isUrgent
                                  ? 'text-[#E5533D] font-medium'
                                  : 'text-[#9A927F]',
                            ].join(' ')}
                          >
                            <span>{formatLongDatePt(iso, lang)}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{formatCountdownPt(iso, lang)}</span>
                          </p>
                          <p className="mt-0.5 text-[14px] text-[#9A927F]">
                            <span>{allT.tipos[doc.tipo]}</span>
                            {doc.remetente && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>{doc.remetente}</span>
                              </>
                            )}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 pt-1">
                          <span className="text-[14px] text-[#6FA67D]">
                            {doc.tratado ? t.handled : ''}
                          </span>
                          <ChevronRight
                            className="w-4 h-4 text-[#9A927F] group-hover:text-[#EDE6D6] transition-colors"
                            strokeWidth={1.5}
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
