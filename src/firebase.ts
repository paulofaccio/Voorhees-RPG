import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  type User,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export const ADMIN_EMAIL = 'paulosergiofaccio@gmail.com';

export function isGlobalAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user?.email &&
      user.email.toLowerCase() === ADMIN_EMAIL &&
      user.emailVerified,
  );
}

export function nicknameToInternalEmail(nickname: string): string {
  const clean = nickname.trim();
  const normalized = clean
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  let hash = 2166136261;
  const lowerClean = clean.toLowerCase();
  for (let i = 0; i < lowerClean.length; i += 1) {
    hash ^= lowerClean.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hashSuffix = (hash >>> 0).toString(36).slice(0, 4).padStart(4, '0');
  const prefix =
    normalized.length >= 3
      ? `${normalized.slice(0, 24)}_${hashSuffix}`
      : `rpg${normalized}${hashSuffix}`;
  return `${prefix}@conta.rpg`;
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  await cred.user.getIdToken(true).catch(() => {});
  return cred;
}

export async function signUpWithNickname(nickname: string, password: string) {
  const cleanNick = nickname.trim().slice(0, 60);
  if (cleanNick.length < 2) {
    throw new Error('O apelido deve ter pelo menos 2 caracteres.');
  }
  if (password.length < 6) {
    throw new Error('A senha deve ter pelo menos 6 caracteres.');
  }
  const email = nicknameToInternalEmail(cleanNick);
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName: cleanNick });
  return cred;
}

export async function signInWithNickname(nickname: string, password: string) {
  const cleanNick = nickname.trim().slice(0, 60);
  if (cleanNick.length < 2) {
    throw new Error('Digite seu apelido para entrar.');
  }
  if (password.length < 6) {
    throw new Error('A senha deve ter pelo menos 6 caracteres.');
  }
  const email = nicknameToInternalEmail(cleanNick);
  return signInWithEmailAndPassword(auth, email, password);
}

export async function updateAuthDisplayName(name: string): Promise<void> {
  if (!auth.currentUser) return;
  const clean = name.trim().slice(0, 60);
  if (!clean) return;
  await updateProfile(auth.currentUser, { displayName: clean });
}

export function formatAuthErrorMessage(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const msg = err instanceof Error ? err.message : String(err ?? '');

  if (
    code === 'auth/operation-not-allowed' ||
    code === 'auth/admin-restricted-operation'
  ) {
    return 'O login por apelido e senha ainda precisa ser ativado no Firebase Console (Authentication → Sign-in method → E-mail/senha). Você já pode entrar com Google enquanto isso.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Esse apelido já está em uso. Escolha outro apelido ou entre na aba Entrar.';
  }
  if (code === 'auth/weak-password') {
    return 'A senha precisa ter pelo menos 6 caracteres.';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password'
  ) {
    return 'Apelido ou senha incorretos.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Este endereço do site ainda não foi autorizado no Firebase Console (Authentication → Configurações → Domínios autorizados).';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Login com Google cancelado.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente de novo.';
  }
  if (msg) return msg;
  return 'Não foi possível concluir a autenticação.';
}

export async function signOutUser() {
  return signOut(auth);
}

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
  path: string | null,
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

let connectionTested = false;

export async function testConnection() {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
