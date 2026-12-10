import { useMemo, useState } from 'react';
import { Search, ChevronRight, X } from 'lucide-react';
import { ArchiveCategory, LanguageCode, SavedDocument } from '../types';
import { ARCHIVE_CATEGORIES } from '../utils/storage';
import { formatShortDatePt } from '../utils/calendar';
import { getTranslations } from '../utils/i18n';
import { UrgencyStamp } from './UrgencyStamp';

interface ArchiveScreenProps {
  lang: LanguageCode;
  documents: SavedDocument[];
  onOpenDocument: (doc: SavedDocument) => void;
  onUpdateDocument: (doc: SavedDocument) => void;
}

type FilterOption = 'Todos' | ArchiveCategory;

const FILTERS: FilterOption[] = ['Todos', ...ARCHIVE_CATEGORIES];

export function ArchiveScreen({
  lang,
  documents,
  onOpenDocument,
  onUpdateDocument,
}: ArchiveScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState<FilterOption>('Todos');
  const [query, setQuery] = useState('');
  const allT = getTranslations(lang);
  const t = allT.archive;

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...documents]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter((doc) => {
        if (selectedCategory !== 'Todos' && doc.categoria !== selectedCategory) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          doc.titulo_curto,
          doc.remetente ?? '',
          allT.tipos[doc.tipo],
          allT.categories[doc.categoria],
          ...doc.resumo,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
  }, [documents, selectedCategory, query, allT.tipos, allT.categories]);

  return (
    <div className="animate-screen-enter">
      <header className="pb-5 border-b border-[#2B2822]/70">
        <h1 className="font-serif text-[2rem] leading-[1.15] text-[#EDE6D6] font-normal">
          {t.title}
        </h1>
        <p className="mt-1.5 text-[16px] text-[#9A927F]">{t.subtitle}</p>

        <div className="mt-5 relative">
          <Search
            className="w-4 h-4 text-[#9A927F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="w-full min-h-[48px] bg-[#161411] border border-[#2B2822] focus:border-[#EDE6D6] rounded-[6px] pl-10 pr-10 text-[16px] text-[#EDE6D6] placeholder:text-[#9A927F]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.searchPlaceholder}
              className="min-h-[48px] min-w-[48px] flex items-center justify-center absolute right-0 top-1/2 -translate-y-1/2 text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.95] transition-all duration-150 cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto pb-1" role="tablist">
          {FILTERS.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={[
                  'min-h-[44px] px-3.5 py-2 rounded-[6px] text-[15px] whitespace-nowrap shrink-0 active:scale-[0.97] transition-all duration-150 cursor-pointer border',
                  active
                    ? 'bg-[#EDE6D6] text-[#0E0D0B] border-[#EDE6D6] font-medium'
                    : 'bg-transparent text-[#9A927F] border-[#2B2822]/80 hover:text-[#EDE6D6] hover:border-[#9A927F]',
                ].join(' ')}
              >
                {allT.categories[cat]}
              </button>
            );
          })}
        </div>
      </header>

      {filteredDocs.length === 0 ? (
        <div className="py-14 text-center">
          <p className="font-serif text-[1.35rem] text-[#EDE6D6]">
            {documents.length === 0 ? t.emptyAll : t.emptyFiltered}
          </p>
          <p className="mt-2 text-[15px] text-[#9A927F]">
            {documents.length === 0 ? t.emptyAllHint : t.emptyFilteredHint}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#2B2822]/60">
          {filteredDocs.map((doc, idx) => (
            <li
              key={doc.id}
              className="py-4 animate-cascade-item"
              style={{ animationDelay: `${Math.min(idx, 10) * 40}ms` }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => onOpenDocument(doc)}
                  className="min-h-[48px] flex-1 text-left flex items-start justify-between gap-4 active:scale-[0.99] transition-transform duration-150 cursor-pointer group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2
                        className={[
                          'font-serif text-[1.25rem] leading-[1.25] font-normal group-hover:underline underline-offset-4',
                          doc.tratado ? 'strike-animated text-[#9A927F]' : 'text-[#EDE6D6]',
                        ].join(' ')}
                      >
                        {doc.titulo_curto}
                      </h2>
                      <UrgencyStamp nivel={doc.urgencia.nivel} lang={lang} compact />
                    </div>

                    <p className="mt-1.5 text-[15px] text-[#9A927F]">
                      <span>{allT.tipos[doc.tipo]}</span>
                      {doc.remetente && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{doc.remetente}</span>
                        </>
                      )}
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {doc.prazo.data
                          ? t.deadlinePrefix(formatShortDatePt(doc.prazo.data, lang))
                          : t.noDeadline}
                      </span>
                    </p>
                  </div>

                  <ChevronRight
                    className="w-5 h-5 text-[#9A927F] group-hover:text-[#EDE6D6] shrink-0 mt-1 transition-colors"
                    strokeWidth={1.5}
                  />
                </button>

                <div className="shrink-0 flex items-center">
                  <label htmlFor={`cat-${doc.id}`} className="sr-only">
                    {doc.titulo_curto}
                  </label>
                  <select
                    id={`cat-${doc.id}`}
                    value={doc.categoria}
                    onChange={(e) =>
                      onUpdateDocument({
                        ...doc,
                        categoria: e.target.value as ArchiveCategory,
                      })
                    }
                    className="min-h-[44px] bg-transparent border border-transparent hover:border-[#2B2822] focus:border-[#EDE6D6] focus:bg-[#161411] rounded-[6px] px-2 text-[14px] text-[#9A927F] hover:text-[#EDE6D6] transition-colors cursor-pointer"
                  >
                    {ARCHIVE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="bg-[#161411] text-[#EDE6D6]">
                        {allT.categories[cat]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
