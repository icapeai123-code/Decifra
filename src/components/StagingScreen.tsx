import { useRef, useState } from 'react';
import {
  Camera,
  FileText,
  Plus,
  Trash2,
  ArrowLeft,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { LanguageCode, StagedFile } from '../types';
import { getTranslations } from '../utils/i18n';
import { PerforatedDivider } from './PerforatedDivider';

interface StagingScreenProps {
  lang: LanguageCode;
  files: StagedFile[];
  errorMessage: string | null;
  technicalError: string | null;
  isOfflineError: boolean;
  onAddMoreFiles: (files: FileList) => void;
  onRemoveFile: (id: string) => void;
  onAnalyze: () => void;
  onCancel: () => void;
}

export function StagingScreen({
  lang,
  files,
  errorMessage,
  technicalError,
  isOfflineError,
  onAddMoreFiles,
  onRemoveFile,
  onAnalyze,
  onCancel,
}: StagingScreenProps) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [showTechDetail, setShowTechDetail] = useState(false);
  const t = getTranslations(lang).staging;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddMoreFiles(e.target.files);
      e.target.value = '';
    }
  };

  return (
    <div className="animate-screen-enter max-w-xl mx-auto">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleChange}
        className="sr-only"
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        multiple
        onChange={handleChange}
        className="sr-only"
      />

      <button
        type="button"
        onClick={onCancel}
        className="min-h-[44px] -ml-2 px-2 inline-flex items-center gap-2 text-[15px] text-[#9A927F] hover:text-[#EDE6D6] active:scale-[0.97] transition-all duration-150 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
        <span>{t.back}</span>
      </button>

      <h1 className="mt-2 font-serif text-[1.85rem] leading-[1.18] text-[#EDE6D6] font-normal">
        {files.length === 1 ? t.onePageReady : t.manyPagesReady(files.length)}
      </h1>
      <p className="mt-1.5 text-[16px] text-[#9A927F]">{t.subtitle}</p>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 border border-[#E5533D]/45 bg-[#161411] rounded-[6px] px-4 py-3.5"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-4 h-4 text-[#E5533D] shrink-0 mt-1" strokeWidth={1.5} />
            <div className="flex-1 min-w-0">
              <p className="text-[15px] font-medium text-[#EDE6D6]">
                {isOfflineError ? t.offlineTitle : errorMessage}
              </p>
              {isOfflineError && (
                <p className="text-[14px] text-[#9A927F] mt-1">{errorMessage}</p>
              )}

              {technicalError && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => setShowTechDetail((prev) => !prev)}
                    aria-expanded={showTechDetail}
                    className="inline-flex items-center gap-1.5 text-[13px] text-[#9A927F] hover:text-[#EDE6D6] transition-colors cursor-pointer"
                  >
                    {showTechDetail ? (
                      <ChevronUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                    <span>{t.technicalDetails}</span>
                  </button>

                  {showTechDetail && (
                    <pre className="mt-2 pt-2 border-t border-dashed border-[#2B2822] text-[12px] leading-[1.45] text-[#9A927F] whitespace-pre-wrap break-words font-mono">
                      {technicalError}
                    </pre>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Folha única para páginas preparadas */}
      <div className="mt-6 bg-[#161411] border border-[#2B2822] rounded-[6px] overflow-hidden">
        <ul className="divide-y divide-[#2B2822]/70 px-4">
          {files.map((file, idx) => (
            <li
              key={file.id}
              className="py-3.5 flex items-center justify-between gap-3 animate-cascade-item"
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {file.previewUrl ? (
                  <img
                    src={file.previewUrl}
                    alt={t.pageLabel(idx + 1)}
                    className="w-11 h-14 object-cover rounded-[4px] border border-[#2B2822] shrink-0 bg-[#0E0D0B]"
                  />
                ) : (
                  <div className="w-11 h-14 rounded-[4px] border border-[#2B2822] bg-[#0E0D0B] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-[#9A927F]" strokeWidth={1.5} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[16px] font-medium text-[#EDE6D6]">
                    {t.pageLabel(idx + 1)}
                  </p>
                  <p className="text-[13px] text-[#9A927F] truncate">{file.name}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRemoveFile(file.id)}
                aria-label={t.pageLabel(idx + 1)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#9A927F] hover:text-[#E5533D] active:scale-[0.95] transition-all duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </li>
          ))}
        </ul>

        <PerforatedDivider />

        <div className="px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => cameraRef.current?.click()}
            className="min-h-[44px] text-[14px] text-[#EDE6D6] hover:text-[#EDE6D6] inline-flex items-center gap-2 underline decoration-[#2B2822] hover:decoration-[#EDE6D6] underline-offset-4 active:scale-[0.97] transition-all duration-150 whitespace-nowrap cursor-pointer"
          >
            <Camera className="w-4 h-4 text-[#9A927F]" strokeWidth={1.5} />
            <span>{t.addPhoto}</span>
          </button>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="min-h-[44px] text-[14px] text-[#9A927F] hover:text-[#EDE6D6] inline-flex items-center gap-1.5 active:scale-[0.97] transition-all duration-150 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>{t.addFile}</span>
          </button>
        </div>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-3.5">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={files.length === 0}
          className="w-full sm:w-auto min-w-[220px] min-h-[52px] px-6 py-3 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[17px] font-medium hover:bg-[#DFD7C4] disabled:opacity-40 active:scale-[0.97] transition-all duration-150 cursor-pointer"
        >
          {errorMessage ? t.retry : t.analyzeDoc}
        </button>
        <p className="text-[14px] text-[#9A927F]">{t.discardNote}</p>
      </div>
    </div>
  );
}
