import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured, ADMIN_EMAILS } from '../config/firebase';

const DEMO_USERS_KEY = 'nammafix_demo_users_v1';
const DEMO_SESSION_KEY = 'nammafix_demo_session_v1';

const DEFAULT_DEMO_USERS = [
  {
    uid: 'demo-citizen-1',
    fullName: 'Asha Rao',
    email: 'asha.citizen@nammafix.in',
    password: 'Citizen@123',
    role: 'citizen',
    createdAt: '2026-11-20T09:00:00.000Z',
  },
  {
    uid: 'demo-admin-1',
    fullName: 'BBMP Civic Administrator',
    email: 'admin@nammafix.in',
    password: 'Admin@123',
    role: 'admin',
    createdAt: '2026-11-01T09:00:00.000Z',
  },
];

function getDemoUsers() {
  try {
    const raw = localStorage.getItem(DEMO_USERS_KEY);
    if (!raw) {
      localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(DEFAULT_DEMO_USERS));
      return DEFAULT_DEMO_USERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_DEMO_USERS;
  } catch {
    return DEFAULT_DEMO_USERS;
  }
}

function saveDemoUsers(users) {
  localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
}

function saveDemoSession(user) {
  if (user) {
    const safeUser = {
      uid: user.uid,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(safeUser));
  } else {
    localStorage.removeItem(DEMO_SESSION_KEY);
  }
}

export function getDemoSession() {
  try {
    const raw = localStorage.getItem(DEMO_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function mapFirebaseError(error) {
  const code = error?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters with letters and numbers.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please check your credentials.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site and try again.';
    case 'auth/operation-not-allowed':
      return 'Google Sign-In is not enabled in Firebase Console. Enable Authentication → Sign-in method → Google.';
    default:
      return error?.message || 'Authentication failed. Please try again.';
  }
}

export async function registerCitizen({ fullName, email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();

  if (!isFirebaseConfigured) {
    const users = getDemoUsers();
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists.');
    }
    const newUser = {
      uid: `demo-citizen-${Date.now()}`,
      fullName: cleanName,
      email: cleanEmail,
      password,
      role: 'citizen',
      createdAt: new Date().toISOString(),
    };
    saveDemoUsers([...users, newUser]);
    const sessionUser = {
      uid: newUser.uid,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
    };
    saveDemoSession(sessionUser);
    return sessionUser;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName });

    const profileData = {
      uid: cred.user.uid,
      fullName: cleanName,
      email: cleanEmail,
      role: 'citizen',
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', cred.user.uid), profileData);

    return {
      uid: cred.user.uid,
      fullName: cleanName,
      email: cleanEmail,
      role: 'citizen',
    };
  } catch (error) {
    throw new Error(mapFirebaseError(error));
  }
}

export async function loginCitizen({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  if (!isFirebaseConfigured) {
    const users = getDemoUsers();
    const byEmail = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (byEmail && byEmail.authProvider === 'google' && !byEmail.password) {
      throw new Error(
        'This Gmail account is linked via Google Sign-In. Click "Continue with Google (Gmail)" to sign in.'
      );
    }
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      throw new Error('Invalid email or password.');
    }
    if (found.role === 'admin') {
      throw new Error('Administrator accounts must sign in through the Admin Login portal.');
    }
    const sessionUser = {
      uid: found.uid,
      fullName: found.fullName,
      email: found.email,
      role: 'citizen',
    };
    saveDemoSession(sessionUser);
    return sessionUser;
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
    const profile = profileSnap.exists() ? profileSnap.data() : null;
    const role =
      profile?.role || (ADMIN_EMAILS.includes(cleanEmail) ? 'admin' : 'citizen');

    if (role === 'admin') {
      await signOut(auth);
      throw new Error('Administrator accounts must sign in through the Admin Login portal.');
    }

    return {
      uid: cred.user.uid,
      fullName: profile?.fullName || cred.user.displayName || 'Bengaluru Citizen',
      email: cred.user.email,
      role: 'citizen',
    };
  } catch (error) {
    if (error.message?.includes('Administrator accounts')) throw error;
    throw new Error(mapFirebaseError(error));
  }
}

export async function loginAdmin({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();

  if (!isFirebaseConfigured) {
    const users = getDemoUsers();
    const byEmail = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (byEmail && byEmail.authProvider === 'google' && !byEmail.password) {
      throw new Error(
        'This Gmail account is linked via Google Sign-In. Click "Continue with Google (Gmail)" to sign in.'
      );
    }
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    if (!found) {
      throw new Error('Invalid administrator credentials.');
    }
    if (found.role !== 'admin') {
      throw new Error('Access Denied: Citizen accounts cannot access the Admin Dashboard.');
    }
    const sessionUser = {
      uid: found.uid,
      fullName: found.fullName,
      email: found.email,
      role: 'admin',
    };
    saveDemoSession(sessionUser);
    return sessionUser;
  }

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    const profileSnap = await getDoc(doc(db, 'users', cred.user.uid));
    const profile = profileSnap.exists() ? profileSnap.data() : null;
    const isAdmin =
      profile?.role === 'admin' || ADMIN_EMAILS.includes(cleanEmail);

    if (!isAdmin) {
      await signOut(auth);
      throw new Error('Access Denied: Citizen accounts cannot access the Admin Dashboard.');
    }

    // Ensure admin user document exists if recognized via VITE_ADMIN_EMAILS
    if (!profileSnap.exists()) {
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        fullName: cred.user.displayName || 'NammaFix Administrator',
        email: cleanEmail,
        role: 'admin',
        createdAt: serverTimestamp(),
      });
    }

    return {
      uid: cred.user.uid,
      fullName: profile?.fullName || cred.user.displayName || 'NammaFix Administrator',
      email: cred.user.email,
      role: 'admin',
    };
  } catch (error) {
    if (error.message?.includes('Access Denied')) throw error;
    throw new Error(mapFirebaseError(error));
  }
}

export async function resetPassword(email) {
  const cleanEmail = email.trim().toLowerCase();

  if (!isFirebaseConfigured) {
    const users = getDemoUsers();
    const exists = users.some((u) => u.email.toLowerCase() === cleanEmail);
    if (!exists) {
      throw new Error('No demo account found with that email address.');
    }
    return 'Demo Mode: Password reset instructions simulated. Use your existing demo password or register a new test account.';
  }

  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return `Password reset link sent to ${cleanEmail}. Check your inbox or spam folder.`;
  } catch (error) {
    throw new Error(mapFirebaseError(error));
  }
}

export function isValidGmailAddress(email = '') {
  return /^[a-zA-Z0-9._%+-]+@(gmail\.com|googlemail\.com)$/i.test(String(email).trim());
}

export async function loginWithGoogle({ gmail = '', fullName = '' } = {}) {
  if (!isFirebaseConfigured) {
    const cleanEmail = gmail.trim().toLowerCase();
    if (!isValidGmailAddress(cleanEmail)) {
      throw new Error('Please enter a valid original Gmail address (e.g. yourname@gmail.com).');
    }

    const users = getDemoUsers();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing?.role === 'admin') {
      throw new Error('Administrator accounts must sign in through the Admin Login portal.');
    }

    const derivedName =
      fullName.trim() ||
      existing?.fullName ||
      cleanEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    if (!existing) {
      const newUser = {
        uid: `gmail-${cleanEmail.replace(/[^a-z0-9]/g, '-')}`,
        fullName: derivedName,
        email: cleanEmail,
        password: '',
        authProvider: 'google',
        role: 'citizen',
        createdAt: new Date().toISOString(),
      };
      saveDemoUsers([...users, newUser]);
      const sessionUser = {
        uid: newUser.uid,
        fullName: newUser.fullName,
        email: newUser.email,
        role: 'citizen',
        authProvider: 'google',
      };
      saveDemoSession(sessionUser);
      return sessionUser;
    }

    const updatedUsers = users.map((u) =>
      u.email.toLowerCase() === cleanEmail
        ? { ...u, fullName: derivedName, authProvider: 'google' }
        : u
    );
    saveDemoUsers(updatedUsers);

    const sessionUser = {
      uid: existing.uid,
      fullName: derivedName,
      email: existing.email,
      role: 'citizen',
      authProvider: 'google',
    };
    saveDemoSession(sessionUser);
    return sessionUser;
  }

  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const cleanEmail = (cred.user.email || '').toLowerCase();

    const userRef = doc(db, 'users', cred.user.uid);
    const profileSnap = await getDoc(userRef);
    const profile = profileSnap.exists() ? profileSnap.data() : null;
    const role =
      profile?.role || (ADMIN_EMAILS.includes(cleanEmail) ? 'admin' : 'citizen');

    if (role === 'admin') {
      await signOut(auth);
      throw new Error('Administrator accounts must sign in through the Admin Login portal.');
    }

    const displayName =
      profile?.fullName || cred.user.displayName || cleanEmail.split('@')[0] || 'Bengaluru Citizen';

    if (!profileSnap.exists()) {
      await setDoc(userRef, {
        uid: cred.user.uid,
        fullName: displayName,
        email: cleanEmail,
        role: 'citizen',
        authProvider: 'google',
        createdAt: serverTimestamp(),
      });
    }

    return {
      uid: cred.user.uid,
      fullName: displayName,
      email: cred.user.email,
      role: 'citizen',
      authProvider: 'google',
    };
  } catch (error) {
    if (error.message?.includes('Administrator accounts')) throw error;
    throw new Error(mapFirebaseError(error));
  }
}

export async function logoutUser() {
  if (!isFirebaseConfigured) {
    saveDemoSession(null);
    return;
  }
  await signOut(auth);
}

export function subscribeToAuth(callback) {
  if (!isFirebaseConfigured) {
    callback(getDemoSession());
    return () => {};
  }

  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      callback(null);
      return;
    }

    try {
      const profileSnap = await getDoc(doc(db, 'users', fbUser.uid));
      const profile = profileSnap.exists() ? profileSnap.data() : null;
      const email = (fbUser.email || '').toLowerCase();
      const role =
        profile?.role || (ADMIN_EMAILS.includes(email) ? 'admin' : 'citizen');

      callback({
        uid: fbUser.uid,
        fullName: profile?.fullName || fbUser.displayName || 'Bengaluru Citizen',
        email: fbUser.email,
        role,
      });
    } catch {
      const email = (fbUser.email || '').toLowerCase();
      callback({
        uid: fbUser.uid,
        fullName: fbUser.displayName || 'Bengaluru Citizen',
        email: fbUser.email,
        role: ADMIN_EMAILS.includes(email) ? 'admin' : 'citizen',
      });
    }
  });
}
