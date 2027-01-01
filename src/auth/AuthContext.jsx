import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { safeDestination } from './destination';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  useEffect(() => {
    if (!supabase) { setAuthError('Sign-in is not configured. Contact the site administrator.'); setLoading(false); return; }
    let alive = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, current) => {
      if (alive) setSession(current);
    });
    supabase.auth.getSession().then(({ data, error }) => {
      if (!alive) return;
      if (error) setAuthError('Your session could not be restored. Please sign in again.');
      setSession(data.session); setLoading(false);
    }).catch(() => { if (alive) { setAuthError('Sign-in is temporarily unavailable.'); setLoading(false); } });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);
  async function signIn(next) {
    if (!supabase) throw new Error('Sign-in is not configured. Contact the site administrator.');
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeDestination(next))}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) throw error;
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    window.location.replace('/login');
  }
  return <AuthContext.Provider value={{ session, user: session?.user, loading, authError, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
