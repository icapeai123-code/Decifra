export type DocumentTipo =
  | 'carta_financas'
  | 'banco'
  | 'senhorio'
  | 'seguro'
  | 'operadora'
  | 'tribunal'
  | 'outro'
  | 'nao_documento';

export type UrgenciaNivel = 'alta' | 'media' | 'baixa';
export type ConfiancaNivel = 'alta' | 'media' | 'baixa';

export type ArchiveCategory =
  | 'Impostos'
  | 'Casa'
  | 'Saúde'
  | 'Trabalho'
  | 'Outros';

export type LanguageCode =
  | 'pt-PT'
  | 'en'
  | 'fr'
  | 'es'
  | 'uk'
  | 'ar'
  | 'hi'
  | 'ro';

export interface AnalysisStep {
  ordem: number;
  acao: string;
}

export interface AnalysisResult {
  tipo: DocumentTipo;
  remetente: string | null;
  titulo_curto: string;
  resumo: string[];
  passos: AnalysisStep[];
  prazo: {
    data: string | null;
    descricao: string | null;
  };
  valor: {
    montante: number | null;
    moeda: string;
  };
  urgencia: {
    nivel: UrgenciaNivel;
    razao: string;
  };
  resposta_pronta: string | null;
  perguntas_a_fazer: string[];
  confianca: ConfiancaNivel;
}

export interface SavedDocument extends AnalysisResult {
  id: string;
  createdAt: string;
  categoria: ArchiveCategory;
  tratado: boolean;
  idiomaAnalise: LanguageCode;
  respostaEditada?: string;
}

export type SubscriptionPlanTier = 'gratis' | 'mensal' | 'anual' | 'avulso';
export type SubscriptionPlanOption = 'mensal' | 'anual' | 'avulso';

export interface AssinaturaInfo {
  ativa: boolean;
  plano: SubscriptionPlanTier;
  validaAte: string | null;
}

export interface AccountBillingState {
  analisesUsadas: number;
  assinatura: AssinaturaInfo;
  creditos: number;
}

export interface UserSettings {
  language: LanguageCode;
  languageMode?: 'auto' | 'manual';
}

export interface StagedFile {
  id: string;
  name: string;
  mimeType: string;
  base64: string;
  previewUrl: string | null;
}

export type AppScreen =
  | 'home'
  | 'staging'
  | 'analyzing'
  | 'result'
  | 'archive'
  | 'deadlines'
  | 'settings'
  | 'subscription';
