import { useCallback, createContext, useContext, useEffect, useState } from 'react';
import { supabase } from './supabase';
import { safeDestination } from './destination';

function identityFor(userId, row) {
  return {
    userId,
    name: [row?.first_name, row?.last_name].filter(Boolean).join(' '),
    photo: row?.avatar_data,
    hideProvider: row?.hide_provider_photo,
  };
}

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
  const user = session?.user;
  const userId = user?.id;
  const [pendingPhoto, setPendingPhoto] = useState(null);
  useEffect(() => { setPendingPhoto(null); }, [userId]);
  const [identity, setIdentity] = useState(null);
  const updateIdentity = useCallback(row => {
    setIdentity(identityFor(userId, row));
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setIdentity(null);
      return;
    }
    let active = true;
    async function loadIdentity() {
      const { data, error } = await supabase.from('user_profiles')
        .select('first_name,last_name,avatar_data,hide_provider_photo').eq('user_id', userId).maybeSingle();
      if (!active || error) return;
      // A profile load or save may have completed while this request was in flight.
      setIdentity(current => current?.userId === userId
        ? current : identityFor(userId, data));
    }
    loadIdentity();
    return () => { active = false; };
  }, [userId]);

  const current = identity?.userId === userId ? identity : null;
  const avatarUrl = current?.photo || (current && !current.hideProvider ? user?.user_metadata?.avatar_url : null);
  const displayName = current?.name || user?.user_metadata?.full_name || user?.email || 'Account';

  async function signIn(next) {
    if (!supabase) throw new Error('Sign-in is not configured. Contact the site administrator.');
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeDestination(next))}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) throw error;
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    window.location.replace('/');
  }
  return <AuthContext.Provider value={{ session, user, displayName, avatarUrl, updateIdentity, pendingPhoto, setPendingPhoto, loading, authError, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
