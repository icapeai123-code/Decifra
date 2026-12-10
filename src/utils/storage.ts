import {
  ArchiveCategory,
  DocumentTipo,
  LanguageCode,
  SavedDocument,
  UserSettings,
} from '../types';
import { detectRegionalLanguage } from './i18n';

const DOCS_KEY = 'decifra_documents_v1';
const SETTINGS_KEY = 'decifra_settings_v1';

export function getDefaultSettings(): UserSettings {
  return {
    language: detectRegionalLanguage(),
    languageMode: 'auto',
  };
}

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'pt-PT',
  languageMode: 'auto',
};

export const LANGUAGE_OPTIONS: Array<{ code: LanguageCode; label: string; native: string }> = [
  { code: 'pt-PT', label: 'Português (Portugal)', native: 'Português' },
  { code: 'en', label: 'Inglês', native: 'English' },
  { code: 'fr', label: 'Francês', native: 'Français' },
  { code: 'es', label: 'Espanhol', native: 'Español' },
  { code: 'uk', label: 'Ucraniano', native: 'Українська' },
  { code: 'ar', label: 'Árabe', native: 'العربية' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'ro', label: 'Romeno', native: 'Română' },
];

export const ARCHIVE_CATEGORIES: ArchiveCategory[] = [
  'Impostos',
  'Casa',
  'Saúde',
  'Trabalho',
  'Outros',
];

export function inferCategoryFromTipo(tipo: DocumentTipo, textHint = ''): ArchiveCategory {
  const hint = textHint.toLowerCase();
  if (
    hint.includes('saúde') ||
    hint.includes('sns') ||
    hint.includes('hospital') ||
    hint.includes('clínica') ||
    hint.includes('médic') ||
    hint.includes('seguro de saúde')
  ) {
    return 'Saúde';
  }
  if (
    hint.includes('trabalho') ||
    hint.includes('emprego') ||
    hint.includes('recibo de vencimento') ||
    hint.includes('contrato de trabalho') ||
    hint.includes('segurança social') ||
    hint.includes('act')
  ) {
    return 'Trabalho';
  }

  switch (tipo) {
    case 'carta_financas':
      return 'Impostos';
    case 'senhorio':
    case 'operadora':
      return 'Casa';
    case 'seguro':
      return hint.includes('casa') || hint.includes('habitação') ? 'Casa' : 'Outros';
    case 'banco':
    case 'tribunal':
    case 'outro':
    case 'nao_documento':
    default:
      return 'Outros';
  }
}

export function getTipoLabel(tipo: DocumentTipo): string {
  switch (tipo) {
    case 'carta_financas':
      return 'Finanças';
    case 'banco':
      return 'Banco';
    case 'senhorio':
      return 'Senhorio';
    case 'seguro':
      return 'Seguro';
    case 'operadora':
      return 'Operadora';
    case 'tribunal':
      return 'Tribunal';
    case 'nao_documento':
      return 'Não é documento';
    case 'outro':
    default:
      return 'Documento';
  }
}

function docsKeyForUser(uid?: string): string {
  return uid ? `${DOCS_KEY}_${uid}` : DOCS_KEY;
}

function settingsKeyForUser(uid?: string): string {
  return uid ? `${SETTINGS_KEY}_${uid}` : SETTINGS_KEY;
}

export function loadDocuments(uid?: string): SavedDocument[] {
  try {
    const raw = localStorage.getItem(docsKeyForUser(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedDocument[];
  } catch {
    return [];
  }
}

export function saveDocuments(docs: SavedDocument[], uid?: string): void {
  try {
    localStorage.setItem(docsKeyForUser(uid), JSON.stringify(docs));
  } catch {
    // Ignorar falha de quota caso o dispositivo esteja cheio
  }
}

export function loadSettings(uid?: string): UserSettings {
  const detected = detectRegionalLanguage();
  try {
    const raw = localStorage.getItem(settingsKeyForUser(uid));
    if (!raw) return getDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    const mode = parsed.languageMode ?? 'auto';
    return {
      language: mode === 'auto' ? detected : (parsed.language ?? detected),
      languageMode: mode,
    };
  } catch {
    return getDefaultSettings();
  }
}

export function saveSettings(settings: UserSettings, uid?: string): void {
  try {
    const clean: UserSettings = {
      language: settings.language,
      languageMode: settings.languageMode ?? 'auto',
    };
    localStorage.setItem(settingsKeyForUser(uid), JSON.stringify(clean));
  } catch {
    // Ignorar falha de quota
  }
}

export function clearAllLocalData(uid?: string): void {
  try {
    localStorage.removeItem(docsKeyForUser(uid));
    localStorage.removeItem(settingsKeyForUser(uid));
    localStorage.removeItem(DOCS_KEY);
    localStorage.removeItem(SETTINGS_KEY);
  } catch {
    // Ignorar
  }
}
