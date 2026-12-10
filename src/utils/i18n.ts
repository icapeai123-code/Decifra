import type { ArchiveCategory, DocumentTipo, LanguageCode, UrgenciaNivel } from '../types';

export function detectRegionalLanguage(): LanguageCode {
  if (typeof navigator === 'undefined') return 'pt-PT';

  const candidates: string[] = [];
  if (Array.isArray(navigator.languages)) {
    candidates.push(...navigator.languages);
  }
  if (navigator.language) {
    candidates.push(navigator.language);
  }
  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) candidates.push(intlLocale);
  } catch {
    // Ignorar se Intl falhar
  }

  for (const raw of candidates) {
    const code = raw.toLowerCase().trim();
    if (code.startsWith('pt')) return 'pt-PT';
    if (code.startsWith('en')) return 'en';
    if (code.startsWith('fr')) return 'fr';
    if (code.startsWith('es')) return 'es';
    if (code.startsWith('uk')) return 'uk';
    if (code.startsWith('ar')) return 'ar';
    if (code.startsWith('hi')) return 'hi';
    if (code.startsWith('ro')) return 'ro';
  }

  return 'pt-PT';
}

export function getIntlLocale(lang: LanguageCode): string {
  switch (lang) {
    case 'pt-PT':
      return 'pt-PT';
    case 'en':
      return 'en-GB';
    case 'fr':
      return 'fr-FR';
    case 'es':
      return 'es-ES';
    case 'uk':
      return 'uk-UA';
    case 'ar':
      return 'ar';
    case 'hi':
      return 'hi-IN';
    case 'ro':
      return 'ro-RO';
  }
}

export function isRtlLanguage(lang: LanguageCode): boolean {
  return lang === 'ar';
}

export interface UiTranslations {
  login: {
    tagline: string;
    continueWithGoogle: string;
    authError: string;
  };
  nav: {
    home: string;
    archive: string;
    deadlines: string;
    settings: string;
    analyzeCta: string;
  };
  home: {
    headline: string;
    subtitle: string;
    takePhoto: string;
    uploadFile: string;
    trustLine: string;
    recentTitle: string;
    viewArchive: string;
    noDeadline: string;
    untilDate: (date: string) => string;
    howItWorksTitle: string;
    step1: string;
    step2: string;
    step3: string;
    offlineSinglePage: string;
    offlineMultiPages: (n: number) => string;
    offlineReadyHint: string;
    offlineWaitingHint: string;
    analyzeNow: string;
    discard: string;
    freeStatusOne: string;
    freeStatusCount: (n: number) => string;
    planActive: string;
    creditStatus: (n: number) => string;
  };
  staging: {
    back: string;
    onePageReady: string;
    manyPagesReady: (n: number) => string;
    subtitle: string;
    offlineTitle: string;
    errorTitle: string;
    pageLabel: (n: number) => string;
    addPhoto: string;
    addFile: string;
    retry: string;
    readFailed: string;
    technicalDetails: string;
    analyzeDoc: string;
    discardNote: string;
    unsupportedFile: string;
    fileTooLarge: string;
    tooManyPages: string;
  };
  analyzing: {
    phrases: [string, string, string];
    multiPageHint: (n: number) => string;
    singlePageHint: string;
    cancel: string;
  };
  result: {
    back: string;
    home: string;
    notDocumentEyebrow: string;
    notDocumentMessage: string;
    takeAnotherPhoto: string;
    deleteRecord: string;
    lowConfidenceNote: string;
    senderUnknown: string;
    whatItSays: string;
    whatToDo: string;
    noActionNeeded: string;
    readyReply: string;
    editableHint: string;
    copy: string;
    copied: string;
    sendWhatsApp: string;
    questionsTitle: (n: number) => string;
    deadline: string;
    addToCalendar: string;
    icsDownloaded: string;
    markedHandled: string;
    markHandled: string;
    noDeadlineIndicated: string;
    amount: string;
    archiveFolder: string;
    disclaimer: string;
    save: string;
    saved: string;
    shareSummary: string;
    summaryCopied: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
  };
  stamps: Record<UrgenciaNivel, string>;
  tipos: Record<DocumentTipo, string>;
  categories: Record<'Todos' | ArchiveCategory, string>;
  archive: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    emptyAll: string;
    emptyFiltered: string;
    emptyAllHint: string;
    emptyFilteredHint: string;
    deadlinePrefix: (date: string) => string;
    noDeadline: string;
  };
  deadlines: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyHint: string;
    thisWeek: string;
    thisMonth: string;
    later: string;
    handled: string;
  };
  settings: {
    title: string;
    subtitle: string;
    languageTitle: string;
    languageHint: string;
    regionDetected: (nativeName: string) => string;
    useRegionAuto: string;
    syncTitle: string;
    syncSignedOutHint: string;
    signInGoogle: string;
    signOut: string;
    signedInAs: (email: string) => string;
    syncingNow: string;
    syncFailed: string;
    planTitle: string;
    planStatusFree: (remaining: number) => string;
    planStatusMonthly: string;
    planStatusAnnual: string;
    planStatusSingle: string;
    planCreditsLine: (n: number) => string;
    planRenewalDate: (date: string) => string;
    manageSubscription: string;
    restorePurchase: string;
    restoringPurchase: string;
    restoreFound: string;
    restoreNone: string;
    restoreError: string;
    viewSubscription: string;
    privacyTitle: string;
    privacyBody: (count: number) => string;
    clearTitle: string;
    clearHint: string;
    clearedConfirmMsg: string;
    clearButton: string;
    clearPrompt: string;
    clearYes: string;
    cancel: string;
    portalNotConfigured: string;
    installTitle: string;
    installHint: string;
    installBtn: string;
    installIosBtn: string;
    installIosTitle: string;
    installIosStep1: string;
    installIosStep2: string;
    installClose: string;
  };
  subscription: {
    back: string;
    title: string;
    subtitle: string;
    monthlyTitle: string;
    monthlyPrice: string;
    monthlyUnit: string;
    monthlyNote: string;
    annualTitle: string;
    annualPrice: string;
    annualUnit: string;
    annualSavings: string;
    annualNote: string;
    singleTitle: string;
    singlePrice: string;
    singleUnit: string;
    singleNote: string;
    chosenStamp: string;
    activeStamp: string;
    activeTitle: string;
    activeMessage: string;
    activeSingleMessage: string;
    activeContinue: string;
    benefits: [string, string, string];
    continueBtn: string;
    notNowLink: string;
    simulateTestBtn: string;
    stripeSecurityNote: string;
    checkoutNotConfigured: string;
    footerVat: string;
    termsLink: string;
    privacyLink: string;
    supportContactLabel: string;
    closeModal: string;
    termsTitle: string;
    termsBody: [string, string, string];
    privacyTitle: string;
    privacyBody: [string, string, string];
  };
  dates: {
    today: string;
    oneDayLeft: string;
    daysLeft: (n: number) => string;
    oneDayAgo: string;
    daysAgo: (n: number) => string;
  };
}

const PT_PT: UiTranslations = {
  login: {
    tagline: 'Cartas e papéis explicados em linguagem simples.',
    continueWithGoogle: 'Continuar com Google',
    authError: 'Não foi possível iniciar sessão com o Google. Tenta novamente.',
  },
  nav: {
    home: 'Início',
    archive: 'Arquivo',
    deadlines: 'Prazos',
    settings: 'Definições',
    analyzeCta: 'Analisar carta',
  },
  home: {
    headline: 'Recebeste uma carta que não percebes?',
    subtitle: 'Finanças, banco, senhorio, seguro. Explicamos em dez segundos.',
    takePhoto: 'Fotografar carta',
    uploadFile: 'Carregar PDF ou imagem',
    trustLine: 'A foto é apagada logo após a análise.',
    recentTitle: 'Últimos documentos',
    viewArchive: 'Ver arquivo',
    noDeadline: 'Sem prazo',
    untilDate: (d) => `Até ${d}`,
    howItWorksTitle: 'Como funciona',
    step1: 'Tira foto à carta ou carrega o PDF. Se tiver várias folhas, podes juntar todas.',
    step2: 'Lemos o papel e explicamos em três frases simples o que diz e o que fazer.',
    step3: 'Guarda só o resumo no teu telemóvel e adiciona os prazos ao calendário.',
    offlineSinglePage: '1 página guardada em memória',
    offlineMultiPages: (n) => `${n} páginas guardadas em memória`,
    offlineReadyHint: 'A ligação voltou. Já podemos analisar o documento.',
    offlineWaitingHint: 'Sem ligação à internet. Assim que a rede voltar, tentaremos analisar.',
    analyzeNow: 'Analisar agora',
    discard: 'Descartar',
    freeStatusOne: '1 análise grátis',
    freeStatusCount: (n) => `${n} análises grátis`,
    planActive: 'Plano ativo',
    creditStatus: (n) => (n === 1 ? '1 análise disponível' : `${n} análises disponíveis`),
  },
  staging: {
    back: 'Voltar',
    onePageReady: 'Página pronta para ler',
    manyPagesReady: (n) => `${n} páginas prontas para ler`,
    subtitle: 'Se a carta tiver frente e verso ou mais folhas, junta-as antes de analisar.',
    offlineTitle: 'Sem ligação à internet',
    errorTitle: 'Não foi possível concluir a leitura',
    pageLabel: (n) => `Página ${n}`,
    addPhoto: 'Fotografar outra página',
    addFile: 'Juntar ficheiro',
    retry: 'Tentar de novo',
    readFailed: 'Não foi possível ler. Tenta de novo',
    technicalDetails: 'Detalhe técnico',
    analyzeDoc: 'Analisar documento',
    discardNote: 'As imagens são descartadas logo após a leitura.',
    unsupportedFile: 'Escolhe apenas fotografias (JPG, PNG, WEBP) ou documentos PDF.',
    fileTooLarge: 'Este ficheiro é demasiado grande. O máximo por PDF é 18 MB.',
    tooManyPages: 'Podes juntar no máximo 10 páginas de cada vez.',
  },
  analyzing: {
    phrases: ['A ler...', 'A procurar prazos...', 'A traduzir para linguagem simples...'],
    multiPageHint: (n) => `A analisar ${n} páginas. A foto será apagada de seguida.`,
    singlePageHint: 'Calma, isto leva apenas alguns segundos.',
    cancel: 'Cancelar',
  },
  result: {
    back: 'Voltar',
    home: 'Início',
    notDocumentEyebrow: 'Imagem não reconhecida como carta',
    notDocumentMessage: 'Isto não parece uma carta ou documento. Tenta com outra foto.',
    takeAnotherPhoto: 'Fotografar carta',
    deleteRecord: 'Apagar registo',
    lowConfidenceNote:
      'Algumas partes não ficaram bem legíveis. Confirma os valores e datas com a carta original ou com um profissional — ou tira nova foto numa mesa plana, com boa luz.',
    senderUnknown: 'Remetente não indicado',
    whatItSays: 'O que diz',
    whatToDo: 'O que tens de fazer',
    noActionNeeded: 'Não é necessária nenhuma ação imediata. Guarda este resumo para referência.',
    readyReply: 'Resposta pronta',
    editableHint: 'Podes editar antes de enviar',
    copy: 'Copiar',
    copied: 'Copiado',
    sendWhatsApp: 'Enviar por WhatsApp',
    questionsTitle: (n) => `Perguntas para um profissional (${n})`,
    deadline: 'Prazo',
    addToCalendar: 'Adicionar ao calendário',
    icsDownloaded: 'Ficheiro .ics descarregado',
    markedHandled: 'Marcado como tratado',
    markHandled: 'Marcar como tratado',
    noDeadlineIndicated: 'Sem prazo indicado',
    amount: 'Valor',
    archiveFolder: 'Pasta no arquivo',
    disclaimer: 'Informação geral, não é aconselhamento jurídico.',
    save: 'Guardar',
    saved: 'Guardado',
    shareSummary: 'Partilhar resumo',
    summaryCopied: 'Resumo copiado',
    delete: 'Apagar',
    confirmDelete: 'Confirmar apagar',
    cancel: 'Cancelar',
  },
  stamps: {
    alta: 'URGENTE',
    media: 'ATENÇÃO',
    baixa: 'SEM PRESSA',
  },
  tipos: {
    carta_financas: 'Finanças',
    banco: 'Banco',
    senhorio: 'Senhorio',
    seguro: 'Seguro',
    operadora: 'Operadora',
    tribunal: 'Tribunal',
    nao_documento: 'Não é documento',
    outro: 'Documento',
  },
  categories: {
    Todos: 'Todos',
    Impostos: 'Impostos',
    Casa: 'Casa',
    Saúde: 'Saúde',
    Trabalho: 'Trabalho',
    Outros: 'Outros',
  },
  archive: {
    title: 'Arquivo',
    subtitle: 'Todos os resumos guardados apenas neste dispositivo ou na tua conta.',
    searchPlaceholder: 'Pesquisar por remetente, título ou assunto...',
    emptyAll: 'Ainda não tens documentos guardados.',
    emptyFiltered: 'Nenhum documento corresponde a este filtro.',
    emptyAllHint: 'Quando analisares uma carta, o resumo aparece aqui.',
    emptyFilteredHint: 'Experimenta limpar a pesquisa ou escolher "Todos".',
    deadlinePrefix: (d) => `Prazo: ${d}`,
    noDeadline: 'Sem prazo',
  },
  deadlines: {
    title: 'Prazos',
    subtitle: 'Datas limite por ordem de chegada. Marca como tratado quando estiver resolvido.',
    emptyTitle: 'Não encontrámos nenhum prazo pendente.',
    emptyHint: 'Quando analisares uma carta com data limite, ela aparece aqui organizada.',
    thisWeek: 'Esta semana',
    thisMonth: 'Este mês',
    later: 'Mais tarde',
    handled: 'Tratado',
  },
  settings: {
    title: 'Definições',
    subtitle: 'Idioma automático da região, sincronização e dados guardados.',
    languageTitle: 'Idioma da aplicação e explicação',
    languageHint:
      'Detetado automaticamente pela tua região. A resposta pronta mantém o idioma original da carta.',
    regionDetected: (nativeName) => `Região detetada: ${nativeName}`,
    useRegionAuto: 'Usar idioma da região',
    syncTitle: 'Conta e sincronização',
    syncSignedOutHint:
      'Opcional: entra com o Google para guardar e sincronizar os teus resumos entre dispositivos.',
    signInGoogle: 'Entrar com Google',
    signOut: 'Terminar sessão',
    signedInAs: (email) => `Sessão iniciada como ${email}`,
    syncingNow: 'A sincronizar...',
    syncFailed: 'Não foi possível sincronizar os dados agora. Tenta mais tarde.',
    planTitle: 'Plano',
    planStatusFree: (remaining) =>
      remaining === 1
        ? 'Grátis — 1 análise restante de 2'
        : `Grátis — ${remaining} análises restantes de 2`,
    planStatusMonthly: 'Plano Mensal ativo',
    planStatusAnnual: 'Plano Anual ativo',
    planStatusSingle: 'Crédito avulso ativo',
    planCreditsLine: (n) =>
      n === 1 ? '1 documento disponível' : `${n} documentos disponíveis`,
    planRenewalDate: (date) => `Renova a ${date}`,
    manageSubscription: 'Gerir subscrição',
    restorePurchase: 'Restaurar compra',
    restoringPurchase: 'A verificar...',
    restoreFound: 'Plano atualizado com os dados da tua conta.',
    restoreNone: 'Nenhuma subscrição ativa encontrada nesta conta.',
    restoreError: 'Não foi possível verificar agora. Tenta novamente.',
    viewSubscription: 'Ver opções de plano',
    privacyTitle: 'Privacidade',
    privacyBody: (count) =>
      `As fotografias e ficheiros PDF são usados apenas durante os segundos da leitura e são descartados logo a seguir. Só o texto do resumo fica guardado (${count} ${count === 1 ? 'documento guardado' : 'documentos guardados'}).`,
    clearTitle: 'Limpar dispositivo',
    clearHint: 'Apaga todo o arquivo, prazos e preferências guardados.',
    clearedConfirmMsg: 'Todos os dados foram apagados.',
    clearButton: 'Apagar todos os dados',
    clearPrompt: 'Tens a certeza? Esta ação apaga os documentos guardados e não pode ser desfeita.',
    clearYes: 'Sim, apagar tudo',
    cancel: 'Cancelar',
    portalNotConfigured:
      'O portal de gestão estará disponível assim que os pagamentos Stripe forem ligados.',
    installTitle: 'Instalar aplicação',
    installHint: 'Adiciona a Decifra ao ecrã principal para abrir mais depressa, como uma app.',
    installBtn: 'Instalar Decifra',
    installIosBtn: 'Como instalar no iPhone',
    installIosTitle: 'Instalar no iPhone ou iPad',
    installIosStep1: 'Toca no botão Partilhar na barra do Safari.',
    installIosStep2: 'Escolhe "Adicionar ao ecrã principal".',
    installClose: 'Fechar',
  },
  subscription: {
    back: 'Voltar',
    title: 'As tuas 2 análises grátis acabaram.',
    subtitle: 'Continua a perceber as tuas cartas sem stress.',
    monthlyTitle: 'Mensal',
    monthlyPrice: '4 €',
    monthlyUnit: 'por mês',
    monthlyNote: 'renovação automática mensal · cancela quando quiseres.',
    annualTitle: 'Anual',
    annualPrice: '29 €',
    annualUnit: 'por ano',
    annualSavings: 'poupas 19 €',
    annualNote: 'renovação automática anual · sem surpresas.',
    singleTitle: 'Só este documento',
    singlePrice: '1 €',
    singleUnit: 'pagamento único',
    singleNote: 'sem renovação nem compromisso.',
    chosenStamp: 'ESCOLHIDO',
    activeStamp: 'ATIVO',
    activeTitle: 'Plano confirmado',
    activeMessage: 'Já podes analisar sem limites.',
    activeSingleMessage: 'Já podes analisar sem limites.',
    activeContinue: 'Continuar',
    benefits: [
      'Análises ilimitadas',
      'Lembretes de prazo por notificação',
      'Explicação em 8 idiomas',
    ],
    continueBtn: 'Continuar',
    notNowLink: 'Agora não',
    simulateTestBtn: 'Simular pagamento (teste)',
    stripeSecurityNote: 'Pagamento seguro via Stripe · IVA incluído.',
    checkoutNotConfigured:
      'Os pagamentos estão a ser ativados para esta loja. Tenta novamente em breve.',
    footerVat: 'Preços com IVA incluído. Podes cancelar a qualquer momento em Definições.',
    termsLink: 'Termos',
    privacyLink: 'Privacidade',
    supportContactLabel: 'Suporte',
    closeModal: 'Fechar',
    termsTitle: 'Termos de utilização',
    termsBody: [
      'A Decifra ajuda a traduzir cartas e documentos burocráticos para linguagem simples e informativa. Não presta aconselhamento jurídico, fiscal ou financeiro.',
      'Os planos Mensal (4 €/mês) e Anual (29 €/ano) renovam automaticamente através da Stripe até serem cancelados pelo utilizador nas Definições. A opção avulsa de 1 € é um pagamento único sem renovação.',
      'Podes cancelar a qualquer momento através do botão "Gerir subscrição" em Definições, mantendo acesso até ao fim do período já pago.',
    ],
    privacyTitle: 'Política de privacidade',
    privacyBody: [
      'As fotografias e ficheiros PDF enviados são processados apenas durante os segundos da leitura e descartados logo a seguir. A imagem original nunca é guardada.',
      'Apenas os resumos em texto, prazos e estado do plano ficam associados à tua conta Google para acesso seguro entre dispositivos.',
      'Podes apagar todos os teus documentos guardados a qualquer momento na secção Definições.',
    ],
  },
  dates: {
    today: 'termina hoje',
    oneDayLeft: 'falta 1 dia',
    daysLeft: (n) => `faltam ${n} dias`,
    oneDayAgo: 'passou há 1 dia',
    daysAgo: (n) => `passou há ${n} dias`,
  },
};

const EN: UiTranslations = {
  login: {
    tagline: 'Letters and paperwork explained in plain language.',
    continueWithGoogle: 'Continue with Google',
    authError: 'Could not sign in with Google. Please try again.',
  },
  nav: {
    home: 'Home',
    archive: 'Archive',
    deadlines: 'Deadlines',
    settings: 'Settings',
    analyzeCta: 'Scan letter',
  },
  home: {
    headline: 'Got a letter you cannot make sense of?',
    subtitle: 'Tax office, bank, landlord, insurance. Explained plainly in ten seconds.',
    takePhoto: 'Photograph letter',
    uploadFile: 'Upload PDF or image',
    trustLine: 'Your photo is deleted right after reading.',
    recentTitle: 'Recent documents',
    viewArchive: 'View archive',
    noDeadline: 'No deadline',
    untilDate: (d) => `Due ${d}`,
    howItWorksTitle: 'How it works',
    step1: 'Take a photo of the letter or upload a PDF. Add multiple pages if needed.',
    step2: 'We read the document and explain in three plain sentences what it means.',
    step3: 'Keep only the summary on your device and export deadlines to your calendar.',
    offlineSinglePage: '1 page held in memory',
    offlineMultiPages: (n) => `${n} pages held in memory`,
    offlineReadyHint: 'Connection is back. Ready to analyze your document.',
    offlineWaitingHint: 'No internet connection. We will analyze as soon as you are back online.',
    analyzeNow: 'Analyze now',
    discard: 'Discard',
    freeStatusOne: '1 free analysis',
    freeStatusCount: (n) => `${n} free analyses`,
    planActive: 'Active plan',
    creditStatus: (n) => (n === 1 ? '1 document credit' : `${n} document credits`),
  },
  staging: {
    back: 'Back',
    onePageReady: 'Page ready to read',
    manyPagesReady: (n) => `${n} pages ready to read`,
    subtitle: 'If the letter has multiple pages or front and back, add them before analyzing.',
    offlineTitle: 'No internet connection',
    errorTitle: 'Could not finish reading',
    pageLabel: (n) => `Page ${n}`,
    addPhoto: 'Take another photo',
    addFile: 'Add file',
    retry: 'Try again',
    readFailed: 'Could not read the document. Try again',
    technicalDetails: 'Technical details',
    analyzeDoc: 'Analyze document',
    discardNote: 'Images are discarded immediately after reading.',
    unsupportedFile: 'Please choose only photos (JPG, PNG, WEBP) or PDF documents.',
    fileTooLarge: 'This file is too large. Maximum PDF size is 18 MB.',
    tooManyPages: 'You can attach up to 10 pages at a time.',
  },
  analyzing: {
    phrases: ['Reading...', 'Looking for deadlines...', 'Translating into plain language...'],
    multiPageHint: (n) => `Reading ${n} pages. The photos will be erased right after.`,
    singlePageHint: 'Take a breath, this only takes a few seconds.',
    cancel: 'Cancel',
  },
  result: {
    back: 'Back',
    home: 'Home',
    notDocumentEyebrow: 'Image not recognized as a letter',
    notDocumentMessage: 'This does not look like a letter or document. Try another photo.',
    takeAnotherPhoto: 'Photograph letter',
    deleteRecord: 'Delete record',
    lowConfidenceNote:
      'Some parts were hard to read. Double-check amounts and dates against the original letter or take a new photo on a flat surface in good light.',
    senderUnknown: 'Sender not listed',
    whatItSays: 'What it says',
    whatToDo: 'What you need to do',
    noActionNeeded: 'No immediate action required. Keep this summary for your records.',
    readyReply: 'Ready reply',
    editableHint: 'Editable before sending',
    copy: 'Copy',
    copied: 'Copied',
    sendWhatsApp: 'Send via WhatsApp',
    questionsTitle: (n) => `Questions for a professional (${n})`,
    deadline: 'Deadline',
    addToCalendar: 'Add to calendar',
    icsDownloaded: '.ics file downloaded',
    markedHandled: 'Marked as handled',
    markHandled: 'Mark as handled',
    noDeadlineIndicated: 'No deadline stated',
    amount: 'Amount',
    archiveFolder: 'Archive folder',
    disclaimer: 'General information only, not legal advice.',
    save: 'Save',
    saved: 'Saved',
    shareSummary: 'Share summary',
    summaryCopied: 'Summary copied',
    delete: 'Delete',
    confirmDelete: 'Confirm delete',
    cancel: 'Cancel',
  },
  stamps: { alta: 'URGENT', media: 'ATTENTION', baixa: 'NO RUSH' },
  tipos: {
    carta_financas: 'Tax Office',
    banco: 'Bank',
    senhorio: 'Landlord',
    seguro: 'Insurance',
    operadora: 'Provider',
    tribunal: 'Court',
    nao_documento: 'Not a document',
    outro: 'Document',
  },
  categories: {
    Todos: 'All',
    Impostos: 'Taxes',
    Casa: 'Home',
    Saúde: 'Health',
    Trabalho: 'Work',
    Outros: 'Other',
  },
  archive: {
    title: 'Archive',
    subtitle: 'All summaries stored on your device or synced account.',
    searchPlaceholder: 'Search by sender, title or topic...',
    emptyAll: 'No saved documents yet.',
    emptyFiltered: 'No document matches this filter.',
    emptyAllHint: 'Once you scan a letter, its summary appears here.',
    emptyFilteredHint: 'Try clearing the search or choosing "All".',
    deadlinePrefix: (d) => `Due: ${d}`,
    noDeadline: 'No deadline',
  },
  deadlines: {
    title: 'Deadlines',
    subtitle: 'Due dates sorted chronologically. Mark as handled once resolved.',
    emptyTitle: 'No pending deadlines found.',
    emptyHint: 'Letters with due dates will appear organized here.',
    thisWeek: 'This week',
    thisMonth: 'This month',
    later: 'Later',
    handled: 'Handled',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Regional language detection, sync, and local data.',
    languageTitle: 'App & explanation language',
    languageHint:
      'Detected automatically from your region. Ready replies stay in the letter’s original language.',
    regionDetected: (nativeName) => `Detected region: ${nativeName}`,
    useRegionAuto: 'Use region language',
    syncTitle: 'Account & cloud sync',
    syncSignedOutHint: 'Optional: sign in with Google to sync your summaries across devices.',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    signedInAs: (email) => `Signed in as ${email}`,
    syncingNow: 'Syncing...',
    syncFailed: 'Could not sync right now. Please try again later.',
    planTitle: 'Plan',
    planStatusFree: (remaining) =>
      remaining === 1
        ? 'Free — 1 of 2 analyses remaining'
        : `Free — ${remaining} of 2 analyses remaining`,
    planStatusMonthly: 'Monthly plan active',
    planStatusAnnual: 'Annual plan active',
    planStatusSingle: 'Single document credit active',
    planCreditsLine: (n) =>
      n === 1 ? '1 document credit left' : `${n} document credits left`,
    planRenewalDate: (date) => `Renews on ${date}`,
    manageSubscription: 'Manage subscription',
    restorePurchase: 'Restore purchase',
    restoringPurchase: 'Checking...',
    restoreFound: 'Plan refreshed from your account.',
    restoreNone: 'No active subscription found for this account.',
    restoreError: 'Could not check right now. Please try again.',
    viewSubscription: 'View plans',
    privacyTitle: 'Privacy',
    privacyBody: (count) =>
      `Photos and PDFs are only processed for a few seconds during reading and immediately discarded. Only text summaries are stored (${count} ${count === 1 ? 'document' : 'documents'}).`,
    clearTitle: 'Clear data',
    clearHint: 'Removes all saved summaries, deadlines and preferences.',
    clearedConfirmMsg: 'All data has been deleted.',
    clearButton: 'Delete all data',
    clearPrompt: 'Are you sure? This permanently deletes your saved documents.',
    clearYes: 'Yes, delete all',
    cancel: 'Cancel',
    portalNotConfigured:
      'The subscription portal will be available once Stripe billing links are connected.',
    installTitle: 'Install app',
    installHint: 'Add Decifra to your home screen for faster access, just like a native app.',
    installBtn: 'Install Decifra',
    installIosBtn: 'Install on iPhone',
    installIosTitle: 'Install on iPhone or iPad',
    installIosStep1: 'Tap the Share button in Safari toolbar.',
    installIosStep2: 'Scroll down and tap "Add to Home Screen".',
    installClose: 'Close',
  },
  subscription: {
    back: 'Back',
    title: 'Your 2 free analyses are used up.',
    subtitle: 'Keep understanding your letters without stress.',
    monthlyTitle: 'Monthly',
    monthlyPrice: '€4',
    monthlyUnit: 'per month',
    monthlyNote: 'auto-renews monthly · cancel anytime.',
    annualTitle: 'Annual',
    annualPrice: '€29',
    annualUnit: 'per year',
    annualSavings: 'save €19',
    annualNote: 'auto-renews annually · no surprises.',
    singleTitle: 'Just this document',
    singlePrice: '€1',
    singleUnit: 'one-time',
    singleNote: 'no renewal, no commitment.',
    chosenStamp: 'CHOSEN',
    activeStamp: 'ACTIVE',
    activeTitle: 'Plan confirmed',
    activeMessage: 'You can now analyze without limits.',
    activeSingleMessage: 'You can now analyze without limits.',
    activeContinue: 'Continue',
    benefits: [
      'Unlimited analyses',
      'Deadline notification reminders',
      'Explanations in 8 languages',
    ],
    continueBtn: 'Continue',
    notNowLink: 'Not now',
    simulateTestBtn: 'Simulate payment (test)',
    stripeSecurityNote: 'Secure checkout via Stripe · VAT included.',
    checkoutNotConfigured:
      'Store payment links are being finalized. Please try again shortly.',
    footerVat: 'VAT included in all prices. Cancel anytime in Settings.',
    termsLink: 'Terms',
    privacyLink: 'Privacy',
    supportContactLabel: 'Support',
    closeModal: 'Close',
    termsTitle: 'Terms of use',
    termsBody: [
      'Decifra translates bureaucratic letters and documents into clear, plain language for informational purposes. It does not provide legal, tax, or financial advice.',
      'Monthly (€4/mo) and Annual (€29/yr) plans renew automatically through Stripe until canceled in Settings. The €1 single-document option is a one-time charge with no renewal.',
      'You can cancel anytime via "Manage subscription" in Settings and keep access until the end of your paid period.',
    ],
    privacyTitle: 'Privacy policy',
    privacyBody: [
      'Uploaded photos and PDFs are processed only for a few seconds during reading and immediately discarded. Original images are never saved.',
      'Only plain-text summaries, deadlines, and plan status are stored under your Google account for cross-device access.',
      'You can delete all your saved documents anytime from Settings.',
    ],
  },
  dates: {
    today: 'due today',
    oneDayLeft: '1 day left',
    daysLeft: (n) => `${n} days left`,
    oneDayAgo: '1 day overdue',
    daysAgo: (n) => `${n} days overdue`,
  },
};

const FR: UiTranslations = {
  ...EN,
  nav: { home: 'Accueil', archive: 'Archives', deadlines: 'Délais', settings: 'Réglages', analyzeCta: 'Lire un courrier' },
  home: {
    ...EN.home,
    headline: 'Un courrier officiel que vous ne comprenez pas ?',
    subtitle: 'Impôts, banque, propriétaire, assurance. Expliqué simplement en dix secondes.',
    takePhoto: 'Photographier le courrier',
    uploadFile: 'Importer PDF ou image',
    trustLine: 'La photo est supprimée juste après la lecture.',
    recentTitle: 'Derniers documents',
    viewArchive: 'Voir les archives',
    noDeadline: 'Sans délai',
    untilDate: (d) => `Jusqu’au ${d}`,
    howItWorksTitle: 'Comment ça marche',
    step1: 'Prenez le courrier en photo ou importez un PDF.',
    step2: 'Nous lisons le document et résumons en trois phrases simples.',
    step3: 'Gardez uniquement le résumé et ajoutez les échéances à votre agenda.',
    analyzeNow: 'Analyser maintenant',
    discard: 'Supprimer',
  },
  analyzing: {
    phrases: ['Lecture en cours...', 'Recherche des délais...', 'Traduction en langage simple...'],
    multiPageHint: (n) => `Analyse de ${n} pages. Les images seront supprimées ensuite.`,
    singlePageHint: 'Un instant, cela ne prend que quelques secondes.',
    cancel: 'Annuler',
  },
  result: {
    ...EN.result,
    back: 'Retour',
    home: 'Accueil',
    whatItSays: 'Ce que dit le courrier',
    whatToDo: 'Ce que vous devez faire',
    readyReply: 'Réponse prête',
    editableHint: 'Modifiable avant envoi',
    copy: 'Copier',
    copied: 'Copié',
    sendWhatsApp: 'Envoyer par WhatsApp',
    questionsTitle: (n) => `Questions pour un professionnel (${n})`,
    deadline: 'Échéance',
    addToCalendar: 'Ajouter au calendrier',
    icsDownloaded: 'Fichier .ics téléchargé',
    markedHandled: 'Marqué comme traité',
    markHandled: 'Marquer comme traité',
    noDeadlineIndicated: 'Aucune échéance indiquée',
    amount: 'Montant',
    archiveFolder: 'Dossier',
    disclaimer: 'Information générale, ne constitue pas un conseil juridique.',
    save: 'Enregistrer',
    saved: 'Enregistré',
    shareSummary: 'Partager le résumé',
    summaryCopied: 'Résumé copié',
    delete: 'Supprimer',
    confirmDelete: 'Confirmer la suppression',
    cancel: 'Annuler',
  },
  stamps: { alta: 'URGENT', media: 'ATTENTION', baixa: 'SANS PRESSE' },
  categories: { Todos: 'Tous', Impostos: 'Impôts', Casa: 'Logement', Saúde: 'Santé', Trabalho: 'Travail', Outros: 'Autres' },
  archive: {
    ...EN.archive,
    title: 'Archives',
    subtitle: 'Tous les résumés enregistrés.',
    searchPlaceholder: 'Rechercher par expéditeur ou titre...',
    emptyAll: 'Aucun document enregistré.',
  },
  deadlines: {
    ...EN.deadlines,
    title: 'Délais',
    subtitle: 'Échéances triées par date.',
    thisWeek: 'Cette semaine',
    thisMonth: 'Ce mois-ci',
    later: 'Plus tard',
    handled: 'Traité',
  },
  settings: {
    ...EN.settings,
    title: 'Réglages',
    languageTitle: 'Langue de l’application et des explications',
    useRegionAuto: 'Utiliser la langue de la région',
    syncTitle: 'Compte et synchronisation',
    signInGoogle: 'Se connecter avec Google',
    signOut: 'Se déconnecter',
    clearButton: 'Supprimer toutes les données',
  },
  dates: {
    today: 'aujourd’hui',
    oneDayLeft: '1 jour restant',
    daysLeft: (n) => `${n} jours restants`,
    oneDayAgo: 'il y a 1 jour',
    daysAgo: (n) => `il y a ${n} jours`,
  },
};

const ES: UiTranslations = {
  ...EN,
  nav: { home: 'Inicio', archive: 'Archivo', deadlines: 'Plazos', settings: 'Ajustes', analyzeCta: 'Leer carta' },
  home: {
    ...EN.home,
    headline: '¿Has recibido una carta que no entiendes?',
    subtitle: 'Hacienda, banco, casero, seguro. Te lo explicamos en diez segundos.',
    takePhoto: 'Fotografiar carta',
    uploadFile: 'Subir PDF o imagen',
    trustLine: 'La foto se borra justo después de analizarla.',
    recentTitle: 'Últimos documentos',
    viewArchive: 'Ver archivo',
    noDeadline: 'Sin plazo',
    untilDate: (d) => `Hasta ${d}`,
    howItWorksTitle: 'Cómo funciona',
    step1: 'Haz una foto a la carta o sube el PDF.',
    step2: 'Leemos el papel y explicamos en tres frases claras qué dice y qué hacer.',
    step3: 'Guarda solo el resumen y añade los plazos a tu calendario.',
    analyzeNow: 'Analizar ahora',
    discard: 'Descartar',
  },
  analyzing: {
    phrases: ['Leyendo...', 'Buscando plazos...', 'Traduciendo a lenguaje sencillo...'],
    multiPageHint: (n) => `Analizando ${n} páginas. La foto se borrará al terminar.`,
    singlePageHint: 'Tranquilo, solo tarda unos segundos.',
    cancel: 'Cancelar',
  },
  result: {
    ...EN.result,
    back: 'Volver',
    home: 'Inicio',
    whatItSays: 'Qué dice',
    whatToDo: 'Qué tienes que hacer',
    readyReply: 'Respuesta lista',
    editableHint: 'Puedes editar antes de enviar',
    copy: 'Copiar',
    copied: 'Copiado',
    sendWhatsApp: 'Enviar por WhatsApp',
    questionsTitle: (n) => `Preguntas para un profesional (${n})`,
    deadline: 'Plazo',
    addToCalendar: 'Añadir al calendario',
    icsDownloaded: 'Archivo .ics descargado',
    markedHandled: 'Marcado como hecho',
    markHandled: 'Marcar como hecho',
    noDeadlineIndicated: 'Sin plazo indicado',
    amount: 'Importe',
    archiveFolder: 'Carpeta en el archivo',
    disclaimer: 'Información general, no es asesoramiento legal.',
    save: 'Guardar',
    saved: 'Guardado',
    shareSummary: 'Compartir resumen',
    summaryCopied: 'Resumen copiado',
    delete: 'Borrar',
    confirmDelete: 'Confirmar borrado',
    cancel: 'Cancelar',
  },
  stamps: { alta: 'URGENTE', media: 'ATENCIÓN', baixa: 'SIN PRISA' },
  categories: { Todos: 'Todos', Impostos: 'Impuestos', Casa: 'Casa', Saúde: 'Salud', Trabalho: 'Trabajo', Outros: 'Otros' },
  archive: {
    ...EN.archive,
    title: 'Archivo',
    subtitle: 'Todos los resúmenes guardados.',
    searchPlaceholder: 'Buscar por remitente, título o tema...',
    emptyAll: 'Todavía no tienes documentos guardados.',
  },
  deadlines: {
    ...EN.deadlines,
    title: 'Plazos',
    subtitle: 'Fechas límite ordenadas por fecha.',
    thisWeek: 'Esta semana',
    thisMonth: 'Este mes',
    later: 'Más adelante',
    handled: 'Hecho',
  },
  settings: {
    ...EN.settings,
    title: 'Ajustes',
    languageTitle: 'Idioma de la aplicación y explicación',
    useRegionAuto: 'Usar idioma de la región',
    syncTitle: 'Cuenta y sincronización',
    signInGoogle: 'Entrar con Google',
    signOut: 'Cerrar sesión',
    clearButton: 'Borrar todos los datos',
  },
  dates: {
    today: 'vence hoy',
    oneDayLeft: 'falta 1 día',
    daysLeft: (n) => `faltan ${n} días`,
    oneDayAgo: 'venció hace 1 día',
    daysAgo: (n) => `venció hace ${n} días`,
  },
};

const UK: UiTranslations = {
  ...EN,
  nav: { home: 'Головна', archive: 'Архів', deadlines: 'Терміни', settings: 'Налаштування', analyzeCta: 'Сканувати' },
  home: {
    ...EN.home,
    headline: 'Отримали лист, який важко зрозуміти?',
    subtitle: 'Податкова, банк, орендодавець, страховка. Пояснюємо простою мовою за 10 секунд.',
    takePhoto: 'Сфотографувати лист',
    uploadFile: 'Завантажити PDF або фото',
    trustLine: 'Фото видаляється одразу після аналізу.',
    recentTitle: 'Останні документи',
    viewArchive: 'Весь архів',
    noDeadline: 'Без терміну',
    untilDate: (d) => `До ${d}`,
  },
  analyzing: {
    phrases: ['Читаємо...', 'Шукаємо терміни...', 'Перекладаємо простою мовою...'],
    multiPageHint: (n) => `Аналіз ${n} сторінок. Фото буде видалено одразу після.`,
    singlePageHint: 'Це займе лише кілька секунд.',
    cancel: 'Скасувати',
  },
  result: {
    ...EN.result,
    back: 'Назад',
    home: 'Головна',
    whatItSays: 'Що там написано',
    whatToDo: 'Що потрібно зробити',
    readyReply: 'Готова відповідь',
    copy: 'Копіювати',
    copied: 'Скопійовано',
    sendWhatsApp: 'Надіслати у WhatsApp',
    deadline: 'Термін',
    addToCalendar: 'Додати в календар',
    noDeadlineIndicated: 'Термін не вказано',
    amount: 'Сума',
    save: 'Зберегти',
    saved: 'Збережено',
    delete: 'Видалити',
  },
  stamps: { alta: 'ТЕРМІНОВО', media: 'УВАГА', baixa: 'НЕ ТЕРМІНОВО' },
  categories: { Todos: 'Усі', Impostos: 'Податки', Casa: 'Житло', Saúde: 'Здоровʼя', Trabalho: 'Робота', Outros: 'Інше' },
  deadlines: { ...EN.deadlines, title: 'Терміни', thisWeek: 'Цього тижня', thisMonth: 'Цього місяця', later: 'Пізніше', handled: 'Виконано' },
  settings: { ...EN.settings, title: 'Налаштування', signInGoogle: 'Увійти через Google', clearButton: 'Видалити всі дані' },
};

const AR: UiTranslations = {
  ...EN,
  nav: { home: 'الرئيسية', archive: 'الأرشيف', deadlines: 'المواعيد', settings: 'الإعدادات', analyzeCta: 'مسح رسالة' },
  home: {
    ...EN.home,
    headline: 'هل وصلك خطاب رسمي لم تفهمه؟',
    subtitle: 'الضرائب، البنك، المؤجر، التأمين. نشرحه بلغة بسيطة في عشر ثوانٍ.',
    takePhoto: 'تصوير الخطاب',
    uploadFile: 'تحميل PDF أو صورة',
    trustLine: 'تُحذف الصورة فور انتهاء التحليل.',
    recentTitle: 'أحدث المستندات',
    viewArchive: 'عرض الأرشيف',
    noDeadline: 'بدون موعد نهائي',
    untilDate: (d) => `حتى ${d}`,
  },
  analyzing: {
    phrases: ['جارٍ القراءة...', 'البحث عن المواعيد...', 'الشرح بلغة بسيطة...'],
    multiPageHint: (n) => `جارٍ تحليل ${n} صفحات. سيتم حذف الصور بعدها فوراً.`,
    singlePageHint: 'الأمر يستغرق بضع ثوانٍ فقط.',
    cancel: 'إلغاء',
  },
  result: {
    ...EN.result,
    back: 'رجوع',
    home: 'الرئيسية',
    whatItSays: 'ماذا يقول الخطاب',
    whatToDo: 'ما عليك فعله',
    readyReply: 'رد جاهز',
    copy: 'نسخ',
    copied: 'تم النسخ',
    sendWhatsApp: 'إرسال عبر واتساب',
    deadline: 'الموعد النهائي',
    addToCalendar: 'إضافة إلى التقويم',
    noDeadlineIndicated: 'لم يُحدد موعد نهائي',
    amount: 'المبلغ',
    save: 'حفظ',
    saved: 'محفوظ',
    delete: 'حذف',
  },
  stamps: { alta: 'عاجل', media: 'انتباه', baixa: 'غير مستعجل' },
  categories: { Todos: 'الكل', Impostos: 'الضرائب', Casa: 'السكن', Saúde: 'الصحة', Trabalho: 'العمل', Outros: 'أخرى' },
  deadlines: { ...EN.deadlines, title: 'المواعيد', thisWeek: 'هذا الأسبوع', thisMonth: 'هذا الشهر', later: 'لاحقاً', handled: 'تم' },
  settings: { ...EN.settings, title: 'الإعدادات', signInGoogle: 'تسجيل الدخول عبر Google', clearButton: 'حذف جميع البيانات' },
};

const HI: UiTranslations = {
  ...EN,
  nav: { home: 'होम', archive: 'फ़ाइलें', deadlines: 'समय-सीमा', settings: 'सेटिंग्स', analyzeCta: 'पत्र पढ़ें' },
  home: {
    ...EN.home,
    headline: 'क्या कोई सरकारी या बैंक का पत्र समझ नहीं आ रहा?',
    subtitle: 'टैक्स, बैंक, मकान मालिक, बीमा। दस सेकंड में आसान भाषा में समझें।',
    takePhoto: 'पत्र की फ़ोटो लें',
    uploadFile: 'PDF या फ़ोटो अपलोड करें',
    trustLine: 'पढ़ने के तुरंत बाद फ़ोटो हटा दी जाती है।',
    recentTitle: 'हाल के दस्तावेज़',
    viewArchive: 'फ़ाइलें देखें',
    noDeadline: 'कोई अंतिम तिथि नहीं',
    untilDate: (d) => `${d} तक`,
  },
  analyzing: {
    phrases: ['पढ़ रहे हैं...', 'अंतिम तिथि खोज रहे हैं...', 'सरल भाषा में लिख रहे हैं...'],
    multiPageHint: (n) => `${n} पृष्ठों का विश्लेषण हो रहा है। फ़ोटो तुरंत हटा दी जाएगी।`,
    singlePageHint: 'बस कुछ ही सेकंड लगेंगे।',
    cancel: 'रद्द करें',
  },
  result: {
    ...EN.result,
    back: 'वापस',
    home: 'होम',
    whatItSays: 'इसमें क्या लिखा है',
    whatToDo: 'आपको क्या करना है',
    readyReply: 'तैयार जवाब',
    copy: 'कॉपी करें',
    copied: 'कॉपी हो गया',
    sendWhatsApp: 'WhatsApp पर भेजें',
    deadline: 'अंतिम तिथि',
    addToCalendar: 'कैलेंडर में जोड़ें',
    noDeadlineIndicated: 'कोई अंतिम तिथि नहीं दी गई',
    amount: 'राशि',
    save: 'सहेजें',
    saved: 'सहेजा गया',
    delete: 'हटाएं',
  },
  stamps: { alta: 'जरूरी', media: 'ध्यान दें', baixa: 'जल्दी नहीं' },
  categories: { Todos: 'सभी', Impostos: 'कर', Casa: 'घर', Saúde: 'स्वास्थ्य', Trabalho: 'काम', Outros: 'अन्य' },
  deadlines: { ...EN.deadlines, title: 'समय-सीमा', thisWeek: 'इस सप्ताह', thisMonth: 'इस महीने', later: 'बाद में', handled: 'हो गया' },
  settings: { ...EN.settings, title: 'सेटिंग्स', signInGoogle: 'Google से साइन इन करें', clearButton: 'सभी डेटा हटाएं' },
};

const RO: UiTranslations = {
  ...EN,
  nav: { home: 'Acasă', archive: 'Arhivă', deadlines: 'Termene', settings: 'Setări', analyzeCta: 'Scanează' },
  home: {
    ...EN.home,
    headline: 'Ai primit o scrisoare pe care nu o înțelegi?',
    subtitle: 'Fisc, bancă, proprietar, asigurare. O explicăm pe înțelesul tuturor în zece secunde.',
    takePhoto: 'Fotografiază scrisoarea',
    uploadFile: 'Încarcă PDF sau imagine',
    trustLine: 'Fotografia este ștearsă imediat după analiză.',
    recentTitle: 'Documente recente',
    viewArchive: 'Vezi arhiva',
    noDeadline: 'Fără termen',
    untilDate: (d) => `Până la ${d}`,
  },
  analyzing: {
    phrases: ['Se citește...', 'Se caută termenele...', 'Se traduce în limbaj simplu...'],
    multiPageHint: (n) => `Se analizează ${n} pagini. Fotografiile sunt șterse imediat după.`,
    singlePageHint: 'Durează doar câteva secunde.',
    cancel: 'Anulează',
  },
  result: {
    ...EN.result,
    back: 'Înapoi',
    home: 'Acasă',
    whatItSays: 'Ce spune documentul',
    whatToDo: 'Ce trebuie să faci',
    readyReply: 'Răspuns pregătit',
    copy: 'Copiază',
    copied: 'Copiat',
    sendWhatsApp: 'Trimite pe WhatsApp',
    deadline: 'Termen limită',
    addToCalendar: 'Adaugă în calendar',
    noDeadlineIndicated: 'Niciun termen indicat',
    amount: 'Sumă',
    save: 'Salvează',
    saved: 'Salvat',
    delete: 'Șterge',
  },
  stamps: { alta: 'URGENT', media: 'ATENȚIE', baixa: 'FĂRĂ GRABĂ' },
  categories: { Todos: 'Toate', Impostos: 'Taxe', Casa: 'Casă', Saúde: 'Sănătate', Trabalho: 'Muncă', Outros: 'Altele' },
  deadlines: { ...EN.deadlines, title: 'Termene', thisWeek: 'Săptămâna aceasta', thisMonth: 'Luna aceasta', later: 'Mai târziu', handled: 'Rezolvat' },
  settings: { ...EN.settings, title: 'Setări', signInGoogle: 'Conectează-te cu Google', clearButton: 'Șterge toate datele' },
};

const TRANSLATIONS: Record<LanguageCode, UiTranslations> = {
  'pt-PT': PT_PT,
  en: EN,
  fr: FR,
  es: ES,
  uk: UK,
  ar: AR,
  hi: HI,
  ro: RO,
};

export function getTranslations(lang: LanguageCode): UiTranslations {
  return TRANSLATIONS[lang] ?? PT_PT;
}
