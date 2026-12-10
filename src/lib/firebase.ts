import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  increment,
  limit,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type {
  AccountBillingState,
  AssinaturaInfo,
  LanguageCode,
  SavedDocument,
  SubscriptionPlanTier,
} from '../types';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleAuthProvider);
export const logOut = () => signOut(auth);

export const DEFAULT_ACCOUNT_BILLING: AccountBillingState = {
  analisesUsadas: 0,
  assinatura: {
    ativa: false,
    plano: 'gratis',
    validaAte: null,
  },
  creditos: 0,
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await auth.authStateReady();
  const user = auth.currentUser;
  if (!user) {
    throw new Error('User must be signed in.');
  }

  const sendWithToken = async (forceRefresh: boolean) => {
    const token = await user.getIdToken(forceRefresh);
    const headers = new Headers(init.headers);
    headers.set('Authorization', `Bearer ${token}`);
    if (typeof init.body === 'string' && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(input, { ...init, headers });
  };

  const res = await sendWithToken(false);
  if (res.status === 401) {
    return sendWithToken(true);
  }
  return res;
}

function clampString(val: string | null | undefined, max: number): string | null {
  if (val == null) return null;
  return val.slice(0, max);
}

function buildFirestoreDocPayload(uid: string, item: SavedDocument) {
  return {
    id: item.id.slice(0, 128),
    ownerId: uid,
    tipo: item.tipo,
    remetente: clampString(item.remetente, 200),
    titulo_curto: item.titulo_curto.slice(0, 160),
    resumo: item.resumo.slice(0, 3).map((s) => s.slice(0, 500)),
    passos: item.passos.slice(0, 20).map((p) => ({
      ordem: p.ordem,
      acao: p.acao.slice(0, 600),
    })),
    prazo: {
      data: clampString(item.prazo.data, 20),
      descricao: clampString(item.prazo.descricao, 400),
    },
    valor: {
      montante: item.valor.montante,
      moeda: (item.valor.moeda || 'EUR').slice(0, 12),
    },
    urgencia: {
      nivel: item.urgencia.nivel,
      razao: item.urgencia.razao.slice(0, 400),
    },
    resposta_pronta: clampString(item.resposta_pronta, 4000),
    respostaEditada: clampString(item.respostaEditada, 4000),
    perguntas_a_fazer: item.perguntas_a_fazer.slice(0, 15).map((q) => q.slice(0, 400)),
    confianca: item.confianca,
    categoria: item.categoria,
    tratado: item.tratado,
    idiomaAnalise: item.idiomaAnalise,
    createdAt: item.createdAt.slice(0, 64),
  };
}

function parseTimestampToIso(raw: unknown): string | null {
  if (!raw) return null;
  if (typeof raw === 'string') return raw;
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'toDate' in raw &&
    typeof (raw as { toDate: () => Date }).toDate === 'function'
  ) {
    return (raw as { toDate: () => Date }).toDate().toISOString();
  }
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'seconds' in raw &&
    typeof (raw as { seconds: number }).seconds === 'number'
  ) {
    return new Date((raw as { seconds: number }).seconds * 1000).toISOString();
  }
  return null;
}

function normalizePlano(raw: unknown): SubscriptionPlanTier {
  if (raw === 'mensal' || raw === 'anual' || raw === 'avulso' || raw === 'gratis') {
    return raw;
  }
  return 'gratis';
}

function parseAssinatura(raw: unknown): AssinaturaInfo {
  if (!raw || typeof raw !== 'object') {
    return { ativa: false, plano: 'gratis', validaAte: null };
  }
  const obj = raw as Record<string, unknown>;
  return {
    ativa: Boolean(obj.ativa),
    plano: normalizePlano(obj.plano),
    validaAte: parseTimestampToIso(obj.validaAte),
  };
}

export interface LoadedUserProfile {
  language: LanguageCode;
  billing: AccountBillingState;
  createdAt: string;
}

export async function loadUserProfileFromFirestore(
  uid: string,
  fromServer = false
): Promise<LoadedUserProfile | null> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = fromServer ? await getDocFromServer(ref) : await getDoc(ref);
    if (!snap.exists()) return null;

    const data = snap.data() as Record<string, unknown>;
    const legacyFreeUsed =
      typeof data.freeAnalysesUsed === 'number' ? data.freeAnalysesUsed : 0;
    const analisesUsadas =
      typeof data.analisesUsadas === 'number'
        ? Math.max(0, Math.floor(data.analisesUsadas))
        : Math.max(0, Math.floor(legacyFreeUsed));

    const hasAssinaturaField = 'assinatura' in data;
    if (!hasAssinaturaField) {
      await updateDoc(ref, {
        analisesUsadas,
        assinatura: { ativa: false, plano: 'gratis', validaAte: null },
        creditos: 0,
        updatedAt: new Date().toISOString(),
        plan: deleteField(),
        freeAnalysesUsed: deleteField(),
        docCredits: deleteField(),
      });
    }

    return {
      language: (typeof data.language === 'string' ? data.language : 'pt-PT') as LanguageCode,
      billing: {
        analisesUsadas,
        assinatura: parseAssinatura(data.assinatura),
        creditos: typeof data.creditos === 'number' ? Math.max(0, Math.floor(data.creditos)) : 0,
      },
      createdAt:
        typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserProfileInFirestore(
  uid: string,
  language: LanguageCode
): Promise<string> {
  const path = `users/${uid}`;
  const nowIso = new Date().toISOString();
  try {
    await setDoc(doc(db, 'users', uid), {
      uid,
      language,
      analisesUsadas: 0,
      assinatura: {
        ativa: false,
        plano: 'gratis',
        validaAte: null,
      },
      creditos: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    });
    return nowIso;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveUserLanguageInFirestore(
  uid: string,
  language: LanguageCode
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await createUserProfileInFirestore(uid, language);
      return;
    }
    await updateDoc(ref, {
      language,
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function incrementAnalisesUsadasInFirestore(
  uid: string,
  fallbackLanguage: LanguageCode = 'pt-PT'
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await createUserProfileInFirestore(uid, fallbackLanguage);
    }
    await updateDoc(ref, {
      analisesUsadas: increment(1),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadDocumentsFromFirestore(uid: string): Promise<SavedDocument[]> {
  const path = `users/${uid}/documents`;
  try {
    const q = query(
      collection(db, 'users', uid, 'documents'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: data.id,
          tipo: data.tipo,
          remetente: data.remetente ?? null,
          titulo_curto: data.titulo_curto,
          resumo: Array.isArray(data.resumo) ? data.resumo : [],
          passos: Array.isArray(data.passos) ? data.passos : [],
          prazo: data.prazo ?? { data: null, descricao: null },
          valor: data.valor ?? { montante: null, moeda: 'EUR' },
          urgencia: data.urgencia ?? { nivel: 'baixa', razao: '' },
          resposta_pronta: data.resposta_pronta ?? null,
          respostaEditada: data.respostaEditada ?? undefined,
          perguntas_a_fazer: Array.isArray(data.perguntas_a_fazer) ? data.perguntas_a_fazer : [],
          confianca: data.confianca ?? 'media',
          categoria: data.categoria ?? 'Outros',
          tratado: Boolean(data.tratado),
          idiomaAnalise: data.idiomaAnalise ?? 'pt-PT',
          createdAt: data.createdAt ?? new Date().toISOString(),
        } as SavedDocument;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveDocumentToFirestore(uid: string, item: SavedDocument): Promise<void> {
  const path = `users/${uid}/documents/${item.id}`;
  try {
    await setDoc(doc(db, 'users', uid, 'documents', item.id), buildFirestoreDocPayload(uid, item));
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDocumentInFirestore(uid: string, item: SavedDocument): Promise<void> {
  const path = `users/${uid}/documents/${item.id}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'documents', item.id), {
      categoria: item.categoria,
      tratado: item.tratado,
      respostaEditada: clampString(item.respostaEditada, 4000),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDocumentFromFirestore(uid: string, docId: string): Promise<void> {
  const path = `users/${uid}/documents/${docId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'documents', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserFirestoreData(uid: string): Promise<void> {
  const path = `users/${uid}/documents`;
  try {
    while (true) {
      const q = query(
        collection(db, 'users', uid, 'documents'),
        where('ownerId', '==', uid),
        limit(450)
      );
      const snap = await getDocs(q);
      if (snap.empty) break;
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      if (snap.size < 450) break;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
