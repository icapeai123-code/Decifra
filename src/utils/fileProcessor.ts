import { AnalysisResult, LanguageCode, StagedFile } from '../types';
import { getTodayIso } from './calendar';
import { getTranslations } from './i18n';
import { authFetch } from '../lib/firebase';

const MAX_PDF_BYTES = 18 * 1024 * 1024;
const MAX_STAGED_FILES = 10;

export class AnalysisError extends Error {
  public technicalDetail: string;

  constructor(message: string, technicalDetail: string) {
    super(message);
    this.name = 'AnalysisError';
    this.technicalDetail = technicalDetail;
  }
}

function isPdfFile(file: File): boolean {
  return (
    file.type === 'application/pdf' ||
    file.name.toLowerCase().endsWith('.pdf')
  );
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(file.name);
}

function fileToBase64Raw(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.split(',')[1] ?? '';
      if (!base64) {
        reject(new Error('Não foi possível ler o ficheiro.'));
        return;
      }
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Erro ao ler o ficheiro selecionado.'));
    reader.readAsDataURL(file);
  });
}

function compressImageFile(
  file: File
): Promise<{ base64: string; mimeType: string; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const maxSide = 1400;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('Não foi possível preparar a imagem.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(objectUrl);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
              const base64 = dataUrl.split(',')[1] ?? '';
              resolve({ base64, mimeType: 'image/jpeg', previewUrl: dataUrl });
              return;
            }
            const previewUrl = URL.createObjectURL(blob);
            const reader = new FileReader();
            reader.onload = () => {
              const result = typeof reader.result === 'string' ? reader.result : '';
              const base64 = result.split(',')[1] ?? '';
              if (!base64) {
                URL.revokeObjectURL(previewUrl);
                reject(new Error('Não foi possível preparar a imagem.'));
                return;
              }
              resolve({ base64, mimeType: 'image/jpeg', previewUrl });
            };
            reader.onerror = () => {
              URL.revokeObjectURL(previewUrl);
              reject(new Error('Erro ao ler a imagem processada.'));
            };
            reader.readAsDataURL(blob);
          },
          'image/jpeg',
          0.8
        );
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível abrir esta imagem. Tenta outro ficheiro.'));
    };

    img.src = objectUrl;
  });
}

export async function prepareStagedFiles(
  fileList: FileList | File[],
  existingCount = 0,
  language: LanguageCode = 'pt-PT'
): Promise<StagedFile[]> {
  const t = getTranslations(language).staging;
  const inputFiles = Array.from(fileList);
  if (inputFiles.length === 0) return [];

  if (existingCount + inputFiles.length > MAX_STAGED_FILES) {
    throw new Error(t.tooManyPages);
  }

  const prepared: StagedFile[] = [];

  for (const file of inputFiles) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    if (isPdfFile(file)) {
      if (file.size > MAX_PDF_BYTES) {
        throw new Error(t.fileTooLarge);
      }
      const base64 = await fileToBase64Raw(file);
      prepared.push({
        id,
        name: file.name || 'Documento.pdf',
        mimeType: 'application/pdf',
        base64,
        previewUrl: null,
      });
    } else if (isImageFile(file)) {
      const { base64, mimeType, previewUrl } = await compressImageFile(file);
      prepared.push({
        id,
        name: file.name || 'Foto.jpg',
        mimeType,
        base64,
        previewUrl: previewUrl || null,
      });
    } else {
      throw new Error(t.unsupportedFile);
    }
  }

  return prepared;
}

export function disposeStagedFiles(files: StagedFile[]): void {
  for (const file of files) {
    if (file.previewUrl && file.previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(file.previewUrl);
    }
  }
}

function waitWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function analyzeDocumentFiles(
  files: StagedFile[],
  language: LanguageCode,
  signal?: AbortSignal
): Promise<AnalysisResult> {
  const userMessage = getTranslations(language).staging.readFailed;
  const payload = JSON.stringify({
    files: files.map((file) => ({
      mimeType: file.mimeType || 'application/octet-stream',
      data: file.base64.replace(/^data:[^;]+;base64,/, ''),
    })),
    language,
    todayIso: getTodayIso(),
  });

  const maxAttempts = 3;
  let lastDetail = '';

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const attemptController = new AbortController();
    const timeoutId = window.setTimeout(() => attemptController.abort(), 32000);
    const onParentAbort = () => attemptController.abort();
    if (signal) {
      if (signal.aborted) {
        window.clearTimeout(timeoutId);
        throw new DOMException('Aborted', 'AbortError');
      }
      signal.addEventListener('abort', onParentAbort, { once: true });
    }

    let response: Response;
    try {
      response = await authFetch('/api/analyze', {
        method: 'POST',
        signal: attemptController.signal,
        body: payload,
      });
    } catch (err) {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener('abort', onParentAbort);
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      lastDetail =
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Tempo limite de ligação excedido (32s).'
          : err instanceof Error
            ? err.message
            : String(err);
      if (attempt < maxAttempts - 1) {
        await waitWithAbort(600 * (attempt + 1), signal);
        continue;
      }
      throw new AnalysisError(userMessage, lastDetail);
    }

    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onParentAbort);

    const contentType = response.headers.get('content-type') ?? '';
    const rawBody = await response.text();
    const isTransientStatus =
      response.status === 502 || response.status === 503 || response.status === 504;
    const isHtmlResponse = !contentType.includes('application/json');

    if ((isHtmlResponse || isTransientStatus) && attempt < maxAttempts - 1) {
      lastDetail = `HTTP ${response.status} (${contentType || 'sem tipo'})`;
      await waitWithAbort(700 * (attempt + 1), signal);
      continue;
    }

    if (isHtmlResponse) {
      throw new AnalysisError(
        userMessage,
        `HTTP ${response.status}: resposta inesperada (${contentType || 'sem tipo'}).`
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawBody);
    } catch (err) {
      const parseErr = err instanceof Error ? err.message : String(err);
      throw new AnalysisError(userMessage, `Erro ao interpretar JSON: ${parseErr}`);
    }

    if (!response.ok) {
      const errPayload = parsed as { error?: string; technicalDetail?: string };
      throw new AnalysisError(
        userMessage,
        errPayload?.technicalDetail || errPayload?.error || `HTTP ${response.status}`
      );
    }

    return parsed as AnalysisResult;
  }

  throw new AnalysisError(userMessage, lastDetail || 'Erro desconhecido na análise.');
}
