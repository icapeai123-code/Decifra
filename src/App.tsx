import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Camera, FolderOpen, Home, Settings } from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { motion, MotionConfig } from 'motion/react';
import {
  AccountBillingState,
  AppScreen,
  LanguageCode,
  SavedDocument,
  StagedFile,
  SubscriptionPlanOption,
  UserSettings,
} from './types';
import {
  FREE_ANALYSES_LIMIT,
  MODO_TESTE,
  canAnalyzeWithBilling,
} from './config/stripe';
import {
  clearAllLocalData,
  getDefaultSettings,
  inferCategoryFromTipo,
  loadDocuments,
  loadSettings,
  saveDocuments,
  saveSettings,
} from './utils/storage';
import {
  AnalysisError,
  analyzeDocumentFiles,
  disposeStagedFiles,
  prepareStagedFiles,
} from './utils/fileProcessor';
import { getIntlLocale, getTranslations, isRtlLanguage } from './utils/i18n';
import {
  DEFAULT_ACCOUNT_BILLING,
  auth,
  authFetch,
  clearUserFirestoreData,
  createUserProfileInFirestore,
  deleteDocumentFromFirestore,
  incrementAnalisesUsadasInFirestore,
  loadDocumentsFromFirestore,
  loadUserProfileFromFirestore,
  logOut,
  saveDocumentToFirestore,
  saveUserLanguageInFirestore,
  signInWithGoogle,
  updateDocumentInFirestore,
} from './lib/firebase';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { StagingScreen } from './components/StagingScreen';
import { AnalyzingScreen } from './components/AnalyzingScreen';
import { ResultScreen } from './components/ResultScreen';
import { ArchiveScreen } from './components/ArchiveScreen';
import { DeadlinesScreen } from './components/DeadlinesScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SubscriptionScreen } from './components/SubscriptionScreen';

interface SimulatedBillingState {
  assinatura?: AccountBillingState['assinatura'];
  creditos: number;
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('home');
  const [previousTab, setPreviousTab] = useState<'home' | 'archive' | 'deadlines'>('home');
  const [documents, setDocuments] = useState<SavedDocument[]>([]);
  const [settings, setSettings] = useState<UserSettings>(() => getDefaultSettings());
  const [billing, setBilling] = useState<AccountBillingState>(DEFAULT_ACCOUNT_BILLING);
  const [simulatedBilling, setSimulatedBilling] = useState<SimulatedBillingState | null>(null);
  const [isPaymentConfirmed, setIsPaymentConfirmed] = useState(false);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [isRestoringPurchase, setIsRestoringPurchase] = useState(false);
  const [restoreFeedback, setRestoreFeedback] = useState<{
    kind: 'success' | 'neutral' | 'error';
    text: string;
  } | null>(null);

  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [queuedOfflineFiles, setQueuedOfflineFiles] = useState<StagedFile[]>([]);
  const [activeDoc, setActiveDoc] = useState<SavedDocument | null>(null);
  const [justAnalyzed, setJustAnalyzed] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [technicalError, setTechnicalError] = useState<string | null>(null);
  const [isOfflineError, setIsOfflineError] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const abortControllerRef = useRef<AbortController | null>(null);
  const quickCameraInputRef = useRef<HTMLInputElement>(null);
  const docSyncTimersRef = useRef<Record<string, number>>({});

  const effectiveBilling = useMemo<AccountBillingState>(() => {
    const simActive = MODO_TESTE ? simulatedBilling : null;
    return {
      analisesUsadas: billing.analisesUsadas,
      assinatura: simActive?.assinatura ?? billing.assinatura,
      creditos: billing.creditos + (simActive?.creditos ?? 0),
    };
  }, [billing, simulatedBilling]);

  const t = getTranslations(settings.language);

  useEffect(() => {
    document.documentElement.lang = getIntlLocale(settings.language);
    document.documentElement.dir = isRtlLanguage(settings.language) ? 'rtl' : 'ltr';
  }, [settings.language]);

  useEffect(() => {
    if (!authReady || !authUser) return;
    saveDocuments(documents, authUser.uid);
  }, [documents, authReady, authUser]);

  useEffect(() => {
    if (!authReady || !authUser) return;
    saveSettings(settings, authUser.uid);
  }, [settings, authReady, authUser]);

  // Subscrever estado de autenticação Firebase e carregar estado da conta do Firestore
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      setAuthError(null);
      setRestoreFeedback(null);

      if (!user) {
        Object.values(docSyncTimersRef.current).forEach((timerId) =>
          window.clearTimeout(timerId)
        );
        docSyncTimersRef.current = {};
        setDocuments([]);
        setBilling(DEFAULT_ACCOUNT_BILLING);
        setSimulatedBilling(null);
        setIsPaymentConfirmed(false);
        setActiveDoc(null);
        setStagedFiles((prev) => {
          disposeStagedFiles(prev);
          return [];
        });
        setQueuedOfflineFiles((prev) => {
          disposeStagedFiles(prev);
          return [];
        });
        setErrorMessage(null);
        setTechnicalError(null);
        setSyncError(null);
        setScreen('home');
        setSettings(getDefaultSettings());
        return;
      }

      const cachedDocs = loadDocuments(user.uid);
      const cachedSettings = loadSettings(user.uid);
      setDocuments(cachedDocs);
      setSettings(cachedSettings);

      const urlParams = new URLSearchParams(window.location.search);
      const returnedFromStripe =
        urlParams.get('pagamento') === 'sucesso' ||
        urlParams.get('pagamento') === 'ok' ||
        urlParams.get('checkout') === 'success' ||
        Boolean(urlParams.get('session_id'));

      if (returnedFromStripe) {
        const cleanUrl = `${window.location.pathname}${window.location.hash}`;
        window.history.replaceState({}, document.title, cleanUrl);
      }

      void (async () => {
        setIsSyncing(true);
        setSyncError(null);
        try {
          const [fsProfile, fsDocs, sqlRes] = await Promise.all([
            loadUserProfileFromFirestore(user.uid, returnedFromStripe),
            loadDocumentsFromFirestore(user.uid),
            authFetch('/api/sync')
              .then((r) => {
                const ct = r.headers.get('content-type') ?? '';
                return r.ok && ct.includes('application/json') ? r.json() : null;
              })
              .catch(() => null),
          ]);

          const sqlDocs: SavedDocument[] = Array.isArray(sqlRes?.documents)
            ? sqlRes.documents
            : [];

          const mergedMap = new Map<string, SavedDocument>();
          for (const d of cachedDocs) mergedMap.set(d.id, d);
          for (const d of sqlDocs) mergedMap.set(d.id, d);
          for (const d of fsDocs) mergedMap.set(d.id, d);
          const mergedDocs = Array.from(mergedMap.values()).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          );
          setDocuments(mergedDocs);

          const fsIds = new Set(fsDocs.map((d) => d.id));
          const sqlIds = new Set(sqlDocs.map((d) => d.id));
          for (const docItem of mergedDocs) {
            if (!fsIds.has(docItem.id)) {
              void saveDocumentToFirestore(user.uid, docItem).catch(() => {});
            }
            if (!sqlIds.has(docItem.id)) {
              void authFetch('/api/sync/documents', {
                method: 'POST',
                body: JSON.stringify(docItem),
              }).catch(() => {});
            }
          }

          if (fsProfile) {
            setBilling(fsProfile.billing);
            setSettings((prev) => ({
              ...prev,
              language:
                prev.languageMode === 'manual' ? prev.language : fsProfile.language,
            }));

            if (returnedFromStripe && (fsProfile.billing.assinatura.ativa || fsProfile.billing.creditos > 0)) {
              setIsPaymentConfirmed(true);
              setScreen('subscription');
            }
          } else {
            await createUserProfileInFirestore(user.uid, cachedSettings.language);
            setBilling(DEFAULT_ACCOUNT_BILLING);
            void authFetch('/api/sync/settings', {
              method: 'PUT',
              body: JSON.stringify({ language: cachedSettings.language }),
            }).catch(() => {});
          }
        } catch (err) {
          console.error('Sync error:', err);
          setSyncError(getTranslations(cachedSettings.language).settings.syncFailed);
        } finally {
          setIsSyncing(false);
        }
      })();
    });

    return unsubscribe;
  }, []);

  const syncLanguageRemote = useCallback(
    (language: LanguageCode) => {
      if (!authReady || !authUser) return;
      void saveUserLanguageInFirestore(authUser.uid, language).catch((err) =>
        console.error(err)
      );
      void authFetch('/api/sync/settings', {
        method: 'PUT',
        body: JSON.stringify({ language }),
      }).catch((err) => console.error(err));
    },
    [authReady, authUser]
  );

  const syncDocumentCreateRemote = useCallback(
    (docItem: SavedDocument) => {
      if (!authReady || !authUser) return;
      void saveDocumentToFirestore(authUser.uid, docItem).catch((err) =>
        console.error(err)
      );
      void authFetch('/api/sync/documents', {
        method: 'POST',
        body: JSON.stringify(docItem),
      }).catch((err) => console.error(err));
    },
    [authReady, authUser]
  );

  const syncDocumentUpdateRemote = useCallback(
    (docItem: SavedDocument) => {
      if (!authReady || !authUser) return;
      void updateDocumentInFirestore(authUser.uid, docItem).catch((err) =>
        console.error(err)
      );
      void authFetch('/api/sync/documents', {
        method: 'POST',
        body: JSON.stringify(docItem),
      }).catch((err) => console.error(err));
    },
    [authReady, authUser]
  );

  const syncDocumentDeleteRemote = useCallback(
    (docId: string) => {
      if (!authReady || !authUser) return;
      void deleteDocumentFromFirestore(authUser.uid, docId).catch((err) =>
        console.error(err)
      );
      void authFetch(`/api/sync/documents/${encodeURIComponent(docId)}`, {
        method: 'DELETE',
      }).catch((err) => console.error(err));
    },
    [authReady, authUser]
  );

  const runAnalysis = useCallback(
    async (
      filesToAnalyze: StagedFile[],
      currentSettings: UserSettings,
      billingSnapshot: AccountBillingState
    ) => {
      if (filesToAnalyze.length === 0) return;

      if (!canAnalyzeWithBilling(billingSnapshot)) {
        setIsPaymentConfirmed(false);
        setScreen('subscription');
        return;
      }

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setQueuedOfflineFiles(filesToAnalyze);
        setStagedFiles([]);
        setIsOfflineError(true);
        setErrorMessage(getTranslations(currentSettings.language).home.offlineWaitingHint);
        setScreen('home');
        return;
      }

      setErrorMessage(null);
      setTechnicalError(null);
      setIsOfflineError(false);
      setScreen('analyzing');

      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        const result = await analyzeDocumentFiles(
          filesToAnalyze,
          currentSettings.language,
          controller.signal
        );

        disposeStagedFiles(filesToAnalyze);
        setStagedFiles([]);
        setQueuedOfflineFiles([]);

        const generatedId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        const hintText = [result.remetente ?? '', result.titulo_curto, ...result.resumo].join(' ');
        const newDoc: SavedDocument = {
          ...result,
          id: generatedId,
          createdAt: new Date().toISOString(),
          categoria: inferCategoryFromTipo(result.tipo, hintText),
          tratado: false,
          idiomaAnalise: currentSettings.language,
        };

        if (result.tipo !== 'nao_documento') {
          setDocuments((prev) => [newDoc, ...prev]);
          syncDocumentCreateRemote(newDoc);

          // Só conta quando a análise termina com sucesso num documento legível.
          // Erros, ficheiros ilegíveis (confiança baixa) e tipo 'nao_documento' não gastam análises.
          if (result.confianca !== 'baixa' && !billingSnapshot.assinatura.ativa) {
            if (billingSnapshot.analisesUsadas < FREE_ANALYSES_LIMIT) {
              setBilling((prev) => ({
                ...prev,
                analisesUsadas: prev.analisesUsadas + 1,
              }));
              if (authUser) {
                void incrementAnalisesUsadasInFirestore(
                  authUser.uid,
                  currentSettings.language
                ).catch((err) => console.error(err));
              }
            } else if (MODO_TESTE && simulatedBilling && simulatedBilling.creditos > 0) {
              setSimulatedBilling((prev) =>
                prev ? { ...prev, creditos: Math.max(0, prev.creditos - 1) } : null
              );
            }
          }
        }

        setActiveDoc(newDoc);
        setJustAnalyzed(true);
        setPreviousTab('home');
        setScreen('result');
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const offlineNow = typeof navigator !== 'undefined' && !navigator.onLine;
        if (offlineNow) {
          setQueuedOfflineFiles(filesToAnalyze);
          setStagedFiles([]);
          setIsOfflineError(true);
          setTechnicalError(null);
          setErrorMessage(getTranslations(currentSettings.language).home.offlineWaitingHint);
          setScreen('home');
        } else {
          setIsOfflineError(false);
          if (err instanceof AnalysisError) {
            setErrorMessage(err.message);
            setTechnicalError(err.technicalDetail);
          } else {
            setErrorMessage(getTranslations(currentSettings.language).staging.readFailed);
            setTechnicalError(err instanceof Error ? err.message : String(err));
          }
          setScreen('staging');
        }
      } finally {
        abortControllerRef.current = null;
      }
    },
    [authUser, simulatedBilling, syncDocumentCreateRemote]
  );

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (authUser && queuedOfflineFiles.length > 0 && screen === 'home') {
        void runAnalysis(queuedOfflineFiles, settings, effectiveBilling);
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [authUser, effectiveBilling, queuedOfflineFiles, runAnalysis, screen, settings]);

  const handleFilesPicked = async (fileList: FileList) => {
    try {
      setErrorMessage(null);
      setTechnicalError(null);
      setIsOfflineError(false);
      const prepared = await prepareStagedFiles(
        fileList,
        stagedFiles.length,
        settings.language
      );
      if (prepared.length === 0) return;

      setStagedFiles((prev) => [...prev, ...prepared]);
      setScreen('staging');
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : t.staging.errorTitle
      );
    }
  };

  const handleRemoveStagedFile = (id: string) => {
    setStagedFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target) disposeStagedFiles([target]);
      const next = prev.filter((f) => f.id !== id);
      if (next.length === 0) {
        setScreen('home');
      }
      return next;
    });
  };

  const handleCancelStaging = () => {
    disposeStagedFiles(stagedFiles);
    setStagedFiles([]);
    setErrorMessage(null);
    setTechnicalError(null);
    setIsOfflineError(false);
    setScreen('home');
  };

  const handleCancelAnalyzing = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setScreen('staging');
  };

  const handleOpenDocument = (
    doc: SavedDocument,
    origin: 'home' | 'archive' | 'deadlines'
  ) => {
    setPreviousTab(origin);
    setActiveDoc(doc);
    setJustAnalyzed(false);
    setScreen('result');
  };

  const handleSaveToArchive = (doc: SavedDocument) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === doc.id);
      if (exists) {
        return prev.map((d) => (d.id === doc.id ? doc : d));
      }
      return [doc, ...prev];
    });
    setActiveDoc(doc);
    syncDocumentCreateRemote(doc);
  };

  const handleUpdateDocument = (updated: SavedDocument) => {
    setDocuments((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    if (activeDoc?.id === updated.id) {
      setActiveDoc(updated);
    }
    const existingTimer = docSyncTimersRef.current[updated.id];
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }
    docSyncTimersRef.current[updated.id] = window.setTimeout(() => {
      delete docSyncTimersRef.current[updated.id];
      syncDocumentUpdateRemote(updated);
    }, 650);
  };

  const handleDeleteDocument = (id: string) => {
    const existingTimer = docSyncTimersRef.current[id];
    if (existingTimer) {
      window.clearTimeout(existingTimer);
      delete docSyncTimersRef.current[id];
    }
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setActiveDoc(null);
    setScreen(previousTab);
    syncDocumentDeleteRemote(id);
  };

  const handleToggleTratado = (id: string) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const updated = { ...d, tratado: !d.tratado };
        syncDocumentUpdateRemote(updated);
        return updated;
      })
    );
  };

  const handleChangeLanguage = (language: LanguageCode, mode: 'auto' | 'manual') => {
    setSettings((prev) => {
      const next = { ...prev, language, languageMode: mode };
      syncLanguageRemote(language);
      return next;
    });
  };

  const handleSignIn = async () => {
    setIsSigningIn(true);
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch {
      setAuthError(t.login.authError);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setSyncError(null);
      await logOut();
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Não foi possível terminar sessão.'
      );
    }
  };

  const handleClearAllData = () => {
    if (!authUser) return;
    Object.values(docSyncTimersRef.current).forEach((timerId) =>
      window.clearTimeout(timerId)
    );
    docSyncTimersRef.current = {};
    clearAllLocalData(authUser.uid);
    setDocuments([]);
    const freshSettings = getDefaultSettings();
    setSettings(freshSettings);
    setActiveDoc(null);
    void clearUserFirestoreData(authUser.uid).catch((err) => console.error(err));
    void authFetch('/api/sync/all', { method: 'DELETE' }).catch((err) =>
      console.error(err)
    );
  };

  // Simulação local em MODO_TESTE — ativa apenas no estado da app sem alterar Firestore
  const handleSimulateTestPayment = (option: SubscriptionPlanOption) => {
    if (!MODO_TESTE) return;

    const now = new Date();
    if (option === 'mensal' || option === 'anual') {
      const validaAte = new Date(now);
      if (option === 'anual') {
        validaAte.setFullYear(validaAte.getFullYear() + 1);
      } else {
        validaAte.setMonth(validaAte.getMonth() + 1);
      }
      setSimulatedBilling({
        assinatura: {
          ativa: true,
          plano: option,
          validaAte: validaAte.toISOString(),
        },
        creditos: simulatedBilling?.creditos ?? 0,
      });
    } else {
      setSimulatedBilling((prev) => ({
        assinatura: prev?.assinatura,
        creditos: (prev?.creditos ?? 0) + 1,
      }));
    }

    setIsPaymentConfirmed(true);
  };

  const handleContinueAfterActivation = () => {
    setIsPaymentConfirmed(false);
    if (stagedFiles.length > 0) {
      void runAnalysis(stagedFiles, settings, effectiveBilling);
    } else if (queuedOfflineFiles.length > 0) {
      void runAnalysis(queuedOfflineFiles, settings, effectiveBilling);
    } else {
      setScreen('home');
    }
  };

  const handleRestorePurchase = async () => {
    if (!authUser) return;
    setIsRestoringPurchase(true);
    setRestoreFeedback(null);
    try {
      const profile = await loadUserProfileFromFirestore(authUser.uid, true);
      if (profile) {
        setBilling(profile.billing);
        if (profile.billing.assinatura.ativa || profile.billing.creditos > 0) {
          setSimulatedBilling(null);
          setRestoreFeedback({ kind: 'success', text: t.settings.restoreFound });
        } else {
          setRestoreFeedback({ kind: 'neutral', text: t.settings.restoreNone });
        }
      } else {
        setRestoreFeedback({ kind: 'neutral', text: t.settings.restoreNone });
      }
    } catch {
      setRestoreFeedback({ kind: 'error', text: t.settings.restoreError });
    } finally {
      setIsRestoringPurchase(false);
    }
  };

  const navigateTab = (tab: 'home' | 'archive' | 'deadlines' | 'settings') => {
    if (screen === 'analyzing') return;
    setIsPaymentConfirmed(false);
    setScreen(tab);
  };

  const isSavedInArchive = activeDoc
    ? documents.some((d) => d.id === activeDoc.id)
    : false;

  const activeNavTab =
    screen === 'result'
      ? previousTab
      : screen === 'staging' || screen === 'analyzing'
        ? 'home'
        : screen === 'subscription'
          ? 'settings'
          : screen;

  const openDeadlinesCount = documents.filter(
    (d) => Boolean(d.prazo.data) && !d.tratado
  ).length;

  const navItems: Array<{
    id: 'home' | 'archive' | 'deadlines' | 'settings';
    label: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'archive', label: t.nav.archive, icon: FolderOpen },
    {
      id: 'deadlines',
      label:
        openDeadlinesCount > 0
          ? `${t.nav.deadlines} (${openDeadlinesCount})`
          : t.nav.deadlines,
      icon: CalendarClock,
    },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh flex flex-col bg-[#0E0D0B] text-[#EDE6D6]">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 paper-noise-overlay"
        />

        {!authReady ? (
          <div className="min-h-dvh bg-[#0E0D0B]" />
        ) : !authUser ? (
          <LoginScreen
            lang={settings.language}
            isSigningIn={isSigningIn}
            errorMessage={authError}
            onSignIn={() => void handleSignIn()}
          />
        ) : (
          <>
            <input
              ref={quickCameraInputRef}
              type="file"
              accept="image/*,application/pdf"
              multiple
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  void handleFilesPicked(e.target.files);
                  e.target.value = '';
                }
              }}
              className="sr-only"
            />

            <header className="hidden md:block border-b border-[#2B2822]/70 bg-[#0E0D0B]">
              <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
                <button
                  type="button"
                  onClick={() => navigateTab('home')}
                  className="font-serif text-[1.6rem] tracking-[-0.015em] text-[#EDE6D6] whitespace-nowrap shrink-0 active:scale-[0.97] transition-transform duration-150 cursor-pointer"
                >
                  Decifra
                </button>

                <nav className="flex items-center gap-7" aria-label={t.nav.home}>
                  {navItems.map((item) => {
                    const isActive = activeNavTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTab(item.id)}
                        className={[
                          'relative min-h-[48px] text-[16px] whitespace-nowrap shrink-0 active:scale-[0.97] transition-all duration-150 cursor-pointer flex items-center',
                          isActive
                            ? 'text-[#EDE6D6] font-medium'
                            : 'text-[#9A927F] hover:text-[#EDE6D6]',
                        ].join(' ')}
                      >
                        <span>{item.label}</span>
                        {isActive && (
                          <motion.span
                            layoutId="desktop-tab-indicator"
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute bottom-2 left-0 right-0 h-[1.5px] bg-[#EDE6D6]"
                          />
                        )}
                      </button>
                    );
                  })}
                </nav>

                <button
                  type="button"
                  onClick={() => quickCameraInputRef.current?.click()}
                  className="min-h-[44px] px-4 py-2 bg-[#EDE6D6] text-[#0E0D0B] rounded-[6px] text-[15px] font-medium inline-flex items-center gap-2 hover:bg-[#DFD7C4] active:scale-[0.97] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Camera className="w-4 h-4" strokeWidth={1.5} />
                  <span>{t.nav.analyzeCta}</span>
                </button>
              </div>
            </header>

            <header className="md:hidden px-6 pt-3.5 pb-2.5 border-b border-[#2B2822]/70 flex items-center justify-between bg-[#0E0D0B]">
              <button
                type="button"
                onClick={() => navigateTab('home')}
                className="font-serif text-[1.45rem] tracking-[-0.015em] text-[#EDE6D6] active:scale-[0.97] transition-transform duration-150 cursor-pointer"
              >
                Decifra
              </button>
            </header>

            <main className="flex-1 w-full max-w-5xl mx-auto px-6 pt-6 pb-32 md:py-10">
              {screen === 'home' && (
                <HomeScreen
                  lang={settings.language}
                  billing={effectiveBilling}
                  recentDocs={documents}
                  queuedOfflineFiles={queuedOfflineFiles}
                  isOnline={isOnline}
                  errorMessage={errorMessage}
                  onDismissError={() => setErrorMessage(null)}
                  onFilesPicked={(fl) => void handleFilesPicked(fl)}
                  onOpenDocument={(doc) => handleOpenDocument(doc, 'home')}
                  onOpenArchive={() => setScreen('archive')}
                  onRetryQueuedOffline={() =>
                    void runAnalysis(queuedOfflineFiles, settings, effectiveBilling)
                  }
                  onClearQueuedOffline={() => {
                    disposeStagedFiles(queuedOfflineFiles);
                    setQueuedOfflineFiles([]);
                  }}
                />
              )}

              {screen === 'staging' && (
                <StagingScreen
                  lang={settings.language}
                  files={stagedFiles}
                  errorMessage={errorMessage}
                  technicalError={technicalError}
                  isOfflineError={isOfflineError}
                  onAddMoreFiles={(fl) => void handleFilesPicked(fl)}
                  onRemoveFile={handleRemoveStagedFile}
                  onAnalyze={() => void runAnalysis(stagedFiles, settings, effectiveBilling)}
                  onCancel={handleCancelStaging}
                />
              )}

              {screen === 'analyzing' && (
                <AnalyzingScreen
                  lang={settings.language}
                  pageCount={stagedFiles.length}
                  onCancel={handleCancelAnalyzing}
                />
              )}

              {screen === 'result' && activeDoc && (
                <ResultScreen
                  lang={settings.language}
                  doc={activeDoc}
                  isSavedInArchive={isSavedInArchive}
                  justAnalyzed={justAnalyzed}
                  onBack={() => setScreen(previousTab)}
                  onSaveToArchive={handleSaveToArchive}
                  onUpdateDocument={handleUpdateDocument}
                  onDeleteDocument={handleDeleteDocument}
                  onAnalyzeAnother={() => quickCameraInputRef.current?.click()}
                />
              )}

              {screen === 'archive' && (
                <ArchiveScreen
                  lang={settings.language}
                  documents={documents}
                  onOpenDocument={(doc) => handleOpenDocument(doc, 'archive')}
                  onUpdateDocument={handleUpdateDocument}
                />
              )}

              {screen === 'deadlines' && (
                <DeadlinesScreen
                  lang={settings.language}
                  documents={documents}
                  onOpenDocument={(doc) => handleOpenDocument(doc, 'deadlines')}
                  onToggleTratado={handleToggleTratado}
                />
              )}

              {screen === 'settings' && (
                <SettingsScreen
                  settings={settings}
                  billing={effectiveBilling}
                  documentCount={documents.length}
                  authUser={authUser}
                  isSyncing={isSyncing}
                  syncError={syncError}
                  isRestoringPurchase={isRestoringPurchase}
                  restoreFeedback={restoreFeedback}
                  onChangeLanguage={handleChangeLanguage}
                  onSignOut={() => void handleSignOut()}
                  onClearAllData={handleClearAllData}
                  onOpenSubscription={() => {
                    setIsPaymentConfirmed(false);
                    setScreen('subscription');
                  }}
                  onRestorePurchase={() => void handleRestorePurchase()}
                />
              )}

              {screen === 'subscription' && (
                <SubscriptionScreen
                  lang={settings.language}
                  uid={authUser.uid}
                  userEmail={authUser.email}
                  hasPendingFiles={stagedFiles.length > 0 || queuedOfflineFiles.length > 0}
                  isPaymentConfirmed={isPaymentConfirmed}
                  onSimulateTestPayment={handleSimulateTestPayment}
                  onContinueAfterActivation={handleContinueAfterActivation}
                  onBack={() => {
                    setIsPaymentConfirmed(false);
                    setScreen(stagedFiles.length > 0 ? 'staging' : 'settings');
                  }}
                />
              )}
            </main>

            {screen !== 'analyzing' && (
              <nav
                aria-label={t.nav.home}
                className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#161411]/95 backdrop-blur-sm border-t border-[#2B2822] pb-safe"
              >
                <div className="grid grid-cols-4 h-[62px]">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNavTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTab(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={[
                          'relative min-h-[48px] flex flex-col items-center justify-center gap-1 text-[11px] active:scale-[0.97] transition-colors duration-150 cursor-pointer',
                          isActive
                            ? 'text-[#EDE6D6] font-medium'
                            : 'text-[#9A927F]',
                        ].join(' ')}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-tab-indicator"
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="absolute top-0 left-4 right-4 h-[1.5px] bg-[#EDE6D6]"
                          />
                        )}
                        <Icon
                          className={[
                            'w-[19px] h-[19px] transition-transform duration-200',
                            isActive ? '-translate-y-[2px]' : 'translate-y-0',
                          ].join(' ')}
                          strokeWidth={1.5}
                        />
                        <span className="truncate max-w-full px-1">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </MotionConfig>
  );
}
