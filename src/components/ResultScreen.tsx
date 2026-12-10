import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Send,
  Share2,
  Trash2,
  AlertTriangle,
  Camera,
} from 'lucide-react';
import { ArchiveCategory, LanguageCode, SavedDocument } from '../types';
import { ARCHIVE_CATEGORIES } from '../utils/storage';
import {
  downloadDeadlineIcs,
  formatCountdownPt,
  formatCurrencyPt,
  formatLongDatePt,
} from '../utils/calendar';
import { getTranslations } from '../utils/i18n';
import { UrgencyStamp } from './UrgencyStamp';
import { PerforatedDivider } from './PerforatedDivider';
import { AnimatedCountdown } from './AnimatedCountdown';

interface ResultScreenProps {
  lang: LanguageCode;
  doc: SavedDocument;
  isSavedInArchive: boolean;
  justAnalyzed: boolean;
  onBack: () => void;
  onSaveToArchive: (doc: SavedDocument) => void;
  onUpdateDocument: (updated: SavedDocument) => void;
  onDeleteDocument: (id: string) => void;
  onAnalyzeAnother: () => void;
}

export function ResultScreen({
  lang,
  doc,
  isSavedInArchive,
  justAnalyzed,
  onBack,
  onSaveToArchive,
  onUpdateDocument,
  onDeleteDocument,
  onAnalyzeAnother,
}: ResultScreenProps) {
  const [replyDraft, setReplyDraft] = useState(
    doc.respostaEditada ?? doc.resposta_pronta ?? ''
  );
  const [copiedReply, setCopiedReply] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [questionsOpen, setQuestionsOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [calendarAdded, setCalendarAdded] = useState(false);

  useEffect(() => {
    setReplyDraft(doc.respostaEditada ?? doc.resposta_pronta ?? '');
    setConfirmDelete(false);
    setQuestionsOpen(false);
  }, [doc.id, doc.respostaEditada, doc.resposta_pronta]);

  const allT = getTranslations(lang);
  const t = allT.result;

  const handleReplyChange = (value: string) => {
    setReplyDraft(value);
    onUpdateDocument({
      ...doc,
      respostaEditada: value,
    });
  };

  const handleCopyReply = async () => {
    if (!replyDraft.trim()) return;
    try {
      await navigator.clipboard.writeText(replyDraft);
      setCopiedReply(true);
      window.setTimeout(() => setCopiedReply(false), 2200);
    } catch {
      // Fallback silencioso caso o browser bloqueie clipboard
    }
  };

  const handleShareSummary = async () => {
    const lines = [
      doc.titulo_curto,
      doc.remetente ? `${doc.remetente}` : '',
      '',
      `${t.whatItSays}:`,
      ...doc.resumo.map((r) => `- ${r}`),
      '',
      doc.prazo.data
        ? `${t.deadline}: ${formatLongDatePt(doc.prazo.data, lang)} (${formatCountdownPt(doc.prazo.data, lang)})`
        : `${t.deadline}: ${t.noDeadlineIndicated}`,
      doc.valor.montante !== null
        ? `${t.amount}: ${formatCurrencyPt(doc.valor.montante, doc.valor.moeda, lang)}`
        : '',
      '',
      `${t.whatToDo}:`,
      ...doc.passos.map((s) => `${s.ordem}. ${s.acao}`),
    ].filter((l) => l !== '');

    const text = lines.join('\n');

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: doc.titulo_curto,
          text,
        });
        return;
      } catch {
        // Utilizador cancelou ou share falhou; tentar copiar
      }
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2200);
    } catch {
      // Ignorar
    }
  };

  const handleAddCalendar = () => {
    downloadDeadlineIcs(doc);
    setCalendarAdded(true);
    window.setTimeout(() => setCalendarAdded(false), 2600);
  };

  const handleCategoryChange = (categoria: ArchiveCategory) => {
    onUpdateDocument({
      ...doc,
      categoria,
    });
  };

  const handleToggleTratado = () => {
    onUpdateDocument({
      ...doc,
      tratado: !doc.tratado,
    });
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(replyDraft)}`;

  if (doc.tipo === 'nao_documento') {
    return (
      <div className="animate-screen-enter max-w-xl mx-auto">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] -ml-2 px-2 inline-flex items-center gap-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.home}</span>
        </button>

        <div className="mt-4 bg-[#161411] border border-[#2B2822] rounded-[6px] overflow-hidden">
          <div className="p-6">
            <p className="text-[13px] text-[#9A927F] uppercase tracking-[0.09em]">
              {t.notDocumentEyebrow}
            </p>
            <h1 className="mt-2 font-serif text-[1.6rem] leading-[1.2] text-[#EDE6D6] font-normal">
              {t.notDocumentMessage}
            </h1>
          </div>

          <PerforatedDivider />

          <div className="p-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onAnalyzeAnother}
              className="min-h-[48px] px-5 py-2.5 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[16px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <Camera className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.takeAnotherPhoto}</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[48px] px-4 py-2.5 border border-[#2B2822] text-[#9A927F] hover:text-[#EDE6D6] hover:border-[#9A927F] rounded-[6px] text-[16px] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              {t.back}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const hasReply = doc.resposta_pronta !== null || replyDraft.trim().length > 0;
  const hasAmount = doc.valor.montante !== null;
  const hasQuestions = doc.perguntas_a_fazer.length > 0;

  return (
    <article className="animate-screen-enter max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] -ml-2 px-2 inline-flex items-center gap-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>{t.back}</span>
        </button>

        <span className="text-[14px] text-[#9A927F] whitespace-nowrap">
          {allT.tipos[doc.tipo]}
          <span aria-hidden="true"> · </span>
          {allT.categories[doc.categoria]}
        </span>
      </div>

      {doc.confianca === 'baixa' && (
        <div
          role="note"
          className="mb-4 border border-[#D99A2B] bg-[#161411] rounded-[6px] px-4 py-3 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#D99A2B] shrink-0 mt-0.5" strokeWidth={1.5} />
          <p className="text-[15px] leading-[1.45] text-[#EDE6D6]">{t.lowConfidenceNote}</p>
        </div>
      )}

      {/* Talão destacável */}
      <div className="bg-[#161411] border border-[#2B2822] rounded-[6px] overflow-hidden">
        {/* Cabeçalho do talão: remetente à esquerda, carimbo à direita */}
        <header
          className="p-5 sm:p-6 animate-cascade-item"
          style={{ animationDelay: '0ms' }}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-medium text-[#9A927F] truncate">
                {doc.remetente || t.senderUnknown}
              </p>
              <h1
                className={[
                  'mt-1 font-serif text-[1.55rem] sm:text-[2rem] leading-[1.15] tracking-[-0.01em] font-normal',
                  doc.tratado ? 'text-[#9A927F]' : 'text-[#EDE6D6]',
                ].join(' ')}
              >
                {doc.titulo_curto}
              </h1>
            </div>
            <div className="pt-1 shrink-0">
              <UrgencyStamp nivel={doc.urgencia.nivel} lang={lang} animate={justAnalyzed} />
            </div>
          </div>
          <p className="mt-2.5 text-[15px] text-[#9A927F] leading-[1.45]">{doc.urgencia.razao}</p>
        </header>

        <PerforatedDivider />

        {/* Bloco 1: O que diz */}
        <section
          className="p-5 sm:p-6 animate-cascade-item"
          style={{ animationDelay: '60ms' }}
          aria-labelledby="sec-resumo"
        >
          <h2
            id="sec-resumo"
            className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
          >
            {t.whatItSays}
          </h2>
          <div className="mt-2.5 space-y-2 text-[17px] leading-[1.52] text-[#EDE6D6]">
            {doc.resumo.map((frase, index) => (
              <p key={index}>{frase}</p>
            ))}
          </div>
        </section>

        <PerforatedDivider />

        {/* Bloco 2: O que tens de fazer — números grandes em serifa ligados por linha vertical */}
        <section
          className="p-5 sm:p-6 animate-cascade-item"
          style={{ animationDelay: '120ms' }}
          aria-labelledby="sec-passos"
        >
          <h2
            id="sec-passos"
            className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
          >
            {t.whatToDo}
          </h2>
          {doc.passos.length > 0 ? (
            <ol className="mt-4">
              {doc.passos.map((passo, index) => (
                <li key={passo.ordem} className="flex gap-4">
                  <div className="flex flex-col items-center shrink-0 w-7">
                    <span className="font-serif text-[1.75rem] leading-none text-[#EDE6D6] tabular-nums">
                      {passo.ordem}
                    </span>
                    {index < doc.passos.length - 1 && (
                      <span className="w-[1px] flex-1 bg-[#2B2822] my-1.5" aria-hidden="true" />
                    )}
                  </div>
                  <p
                    className={[
                      'text-[17px] leading-[1.52] text-[#EDE6D6] flex-1',
                      index < doc.passos.length - 1 ? 'pb-5' : 'pb-0',
                    ].join(' ')}
                  >
                    {passo.acao}
                  </p>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 text-[17px] text-[#9A927F]">{t.noActionNeeded}</p>
          )}
        </section>

        <PerforatedDivider />

        {/* Bloco 3: Prazo */}
        <section
          className="p-5 sm:p-6 animate-cascade-item"
          style={{ animationDelay: '180ms' }}
          aria-labelledby="sec-prazo"
        >
          <h2
            id="sec-prazo"
            className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
          >
            {t.deadline}
          </h2>

          {doc.prazo.data ? (
            <div className="mt-2.5">
              <p className="font-serif text-[1.5rem] leading-[1.2] text-[#EDE6D6] tabular-nums">
                {formatLongDatePt(doc.prazo.data, lang)}
              </p>
              <p className="mt-1 text-[16px] font-medium text-[#9A927F] tabular-nums">
                <AnimatedCountdown iso={doc.prazo.data} lang={lang} animate={justAnalyzed} />
              </p>
              {doc.prazo.descricao && (
                <p className="mt-2 text-[15px] text-[#9A927F] leading-[1.45]">
                  {doc.prazo.descricao}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleAddCalendar}
                  className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {calendarAdded ? (
                    <>
                      <Check className="w-4 h-4 text-[#6FA67D]" strokeWidth={1.5} />
                      <span>{t.icsDownloaded}</span>
                    </>
                  ) : (
                    <>
                      <CalendarPlus className="w-4 h-4" strokeWidth={1.5} />
                      <span>{t.addToCalendar}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleTratado}
                  aria-pressed={doc.tratado}
                  className={[
                    'min-h-[48px] px-4 py-2 border rounded-[6px] text-[15px] inline-flex items-center gap-2 active:scale-[0.97] transition-all duration-150 cursor-pointer',
                    doc.tratado
                      ? 'border-[#6FA67D] text-[#6FA67D] bg-[#0E0D0B] font-medium'
                      : 'border-[#2B2822] text-[#9A927F] hover:border-[#EDE6D6] hover:text-[#EDE6D6]',
                  ].join(' ')}
                >
                  <Check className="w-4 h-4" strokeWidth={1.5} />
                  <span>{doc.tratado ? t.markedHandled : t.markHandled}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-2.5">
              <p className="font-serif text-[1.25rem] text-[#EDE6D6]">{t.noDeadlineIndicated}</p>
              {doc.prazo.descricao && (
                <p className="mt-1 text-[15px] text-[#9A927F]">{doc.prazo.descricao}</p>
              )}
            </div>
          )}
        </section>

        {/* Bloco 4 (opcional): Valor */}
        {hasAmount && (
          <>
            <PerforatedDivider />
            <section
              className="p-5 sm:p-6 animate-cascade-item"
              style={{ animationDelay: '240ms' }}
              aria-labelledby="sec-valor"
            >
              <h2
                id="sec-valor"
                className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
              >
                {t.amount}
              </h2>
              <p className="mt-2 font-serif text-[2.1rem] leading-[1.15] text-[#EDE6D6] tabular-nums">
                {formatCurrencyPt(doc.valor.montante!, doc.valor.moeda, lang)}
              </p>
            </section>
          </>
        )}

        {/* Bloco 5 (opcional): Resposta pronta */}
        {hasReply && (
          <>
            <PerforatedDivider />
            <section
              className="p-5 sm:p-6 animate-cascade-item"
              style={{ animationDelay: '300ms' }}
              aria-labelledby="sec-resposta"
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2
                  id="sec-resposta"
                  className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
                >
                  {t.readyReply}
                </h2>
                <span className="text-[13px] text-[#9A927F]">{t.editableHint}</span>
              </div>

              <textarea
                value={replyDraft}
                onChange={(e) => handleReplyChange(e.target.value)}
                rows={5}
                aria-label={t.readyReply}
                className="mt-3 w-full bg-[#0E0D0B] border border-[#2B2822] focus:border-[#EDE6D6] rounded-[6px] p-3.5 text-[16px] leading-[1.5] text-[#EDE6D6] resize-y"
              />

              <div className="mt-3 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className="min-h-[48px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {copiedReply ? (
                    <>
                      <Check className="w-4 h-4" strokeWidth={1.5} />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" strokeWidth={1.5} />
                      <span>{t.copy}</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150"
                >
                  <Send className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t.sendWhatsApp}</span>
                </a>
              </div>
            </section>
          </>
        )}

        {/* Bloco 6 (opcional): Perguntas para um profissional */}
        {hasQuestions && (
          <>
            <PerforatedDivider />
            <section
              className="p-5 sm:p-6 animate-cascade-item"
              style={{ animationDelay: '360ms' }}
              aria-labelledby="sec-perguntas"
            >
              <button
                type="button"
                id="sec-perguntas"
                aria-expanded={questionsOpen}
                onClick={() => setQuestionsOpen((prev) => !prev)}
                className="w-full min-h-[48px] flex items-center justify-between gap-4 text-left active:scale-[0.99] transition-transform duration-150 cursor-pointer"
              >
                <span className="text-[16px] font-medium text-[#EDE6D6]">
                  {t.questionsTitle(doc.perguntas_a_fazer.length)}
                </span>
                {questionsOpen ? (
                  <ChevronUp className="w-5 h-5 text-[#9A927F] shrink-0" strokeWidth={1.5} />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#9A927F] shrink-0" strokeWidth={1.5} />
                )}
              </button>

              {questionsOpen && (
                <ul className="mt-3 space-y-2.5 text-[16px] leading-[1.5] text-[#EDE6D6]/90 list-disc pl-5">
                  {doc.perguntas_a_fazer.map((pergunta, i) => (
                    <li key={i}>{pergunta}</li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        <PerforatedDivider />

        {/* Rodapé do talão: pasta, ações e nota de isenção */}
        <footer
          className="p-5 sm:p-6 space-y-5 animate-cascade-item"
          style={{ animationDelay: '420ms' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <label
              htmlFor="doc-category-select"
              className="text-[13px] font-semibold uppercase tracking-[0.09em] text-[#9A927F]"
            >
              {t.archiveFolder}
            </label>
            <select
              id="doc-category-select"
              value={doc.categoria}
              onChange={(e) => handleCategoryChange(e.target.value as ArchiveCategory)}
              className="w-full sm:w-56 min-h-[48px] bg-[#0E0D0B] border border-[#2B2822] focus:border-[#EDE6D6] rounded-[6px] px-3.5 text-[16px] text-[#EDE6D6]"
            >
              {ARCHIVE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {allT.categories[cat]}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSaveToArchive(doc)}
              className="min-h-[48px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <Check className="w-4 h-4" strokeWidth={1.5} />
              <span>{isSavedInArchive ? t.saved : t.save}</span>
            </button>

            <button
              type="button"
              onClick={handleShareSummary}
              className="min-h-[48px] px-4 py-2 border border-[#2B2822] bg-[#0E0D0B] text-[#EDE6D6] rounded-[6px] text-[15px] inline-flex items-center gap-2 hover:border-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
            >
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
              <span>{copiedShare ? t.summaryCopied : t.shareSummary}</span>
            </button>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[48px] px-4 py-2 border border-[#2B2822] text-[#9A927F] hover:text-[#E5533D] hover:border-[#E5533D] rounded-[6px] text-[15px] inline-flex items-center gap-2 active:scale-[0.97] transition-all duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                <span>{t.delete}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDeleteDocument(doc.id)}
                  className="min-h-[48px] px-4 py-2 bg-[#E5533D] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {t.confirmDelete}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[48px] px-3 py-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
                >
                  {t.cancel}
                </button>
              </div>
            )}
          </div>

          <p className="text-[14px] text-[#9A927F]">{t.disclaimer}</p>
        </footer>
      </div>
    </article>
  );
}
