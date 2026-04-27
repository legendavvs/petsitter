import { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase/config';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Отримати або створити профіль у Firestore
  const fetchOrCreateProfile = async (firebaseUser) => {
    try {
      const ref = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        return snap.data();
      } else {
        const profile = {
          displayName: firebaseUser.displayName,
          email: firebaseUser.email,
          photoURL: firebaseUser.photoURL,
          role: 'owner',
          createdAt: serverTimestamp(),
        };
        await setDoc(ref, profile);
        return profile;
      }
    } catch (err) {
      console.error('Помилка профілю:', err);
      return { role: 'owner' };
    }
  };

  useEffect(() => {
    // Спочатку обробляємо redirect result — і тільки після нього запускаємо listener
    const init = async () => {
      try {
        await getRedirectResult(auth);
        // Якщо редірект вдалий — onAuthStateChanged спрацює з user
      } catch (err) {
        console.error('Redirect result error:', err.code, err.message);
        if (err.code === 'auth/unauthorized-domain') {
          setAuthError('Домен localhost не авторизований у Firebase. Додайте localhost у Firebase Console → Authentication → Settings → Authorized domains.');
        } else if (err.code === 'auth/popup-closed-by-user') {
          setAuthError('');
        } else {
          setAuthError(`Помилка авторизації: ${err.message}`);
        }
      }
    };

    init();

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setAuthError('');
        const profile = await fetchOrCreateProfile(firebaseUser);
        setUserProfile(profile);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Спробуємо Popup спочатку, fallback до Redirect якщо заблоковано
  const signInWithGoogle = async () => {
    setAuthError('');
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      // Спочатку пробуємо popup (швидше і зручніше)
      await signInWithPopup(auth, provider);
    } catch (err) {
      if (
        err.code === 'auth/popup-blocked' ||
        err.code === 'auth/popup-closed-by-user' ||
        err.code === 'auth/cancelled-popup-request'
      ) {
        // Якщо popup заблоковано — переходимо на redirect
        try {
          await signInWithRedirect(auth, provider);
        } catch (redirectErr) {
          console.error('Redirect error:', redirectErr);
          setAuthError(`Помилка: ${redirectErr.message}`);
        }
      } else if (err.code === 'auth/unauthorized-domain') {
        setAuthError('Додайте localhost до авторизованих доменів у Firebase Console → Authentication → Settings.');
      } else {
        console.error('Auth error:', err.code, err.message);
        setAuthError(`Помилка входу: ${err.message}`);
      }
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUserRole = async (role) => {
    if (!user) return;
    const ref = doc(db, 'users', user.uid);
    await setDoc(ref, { role }, { merge: true });
    setUserProfile(prev => ({ ...prev, role }));
  };

  const getToken = async () => {
    if (!user) return null;
    return await user.getIdToken();
  };

  const value = {
    user,
    userProfile,
    loading,
    authError,
    signInWithGoogle,
    logout,
    updateUserRole,
    getToken,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
