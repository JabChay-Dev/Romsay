import { useEffect, useRef, useState } from 'react';
import { conversationWindow, sendSoraMessages } from '../services/soraService';

export default function useSoraChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('auto');
  const [note, setNote] = useState(() => {
    try { return localStorage.getItem('sora.note') || ''; } catch { return ''; }
  });
  useEffect(() => {
    function sync(event) {
      if (event.key === 'sora.note' || event.key === null) setNote(event.newValue || '');
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
  function saveNote(value) {
    try {
      if (value) localStorage.setItem('sora.note', value);
      else localStorage.removeItem('sora.note');
      setNote(value);
      setError('');
    } catch { setError('Cannot update browser storage. Check your privacy settings.'); }
  }
  const busy = useRef(false);
  async function sendMessage(text) {
    if (!text.trim() || busy.current) return;
    busy.current = true;
    const user = { id: crypto.randomUUID(), role: 'user', content: text.trim() };
    // Failed sends are visible, but are never passed into the next conversation.
    const active = [...messages.filter(m => !m.failed), user];
    setMessages(previous => [...previous, user]);
    setError('');
    setLoading(true);
    const id = crypto.randomUUID();
    const { recent, recap } = conversationWindow(active);
    try {
      await sendSoraMessages(recent, { mode, recap, note }, (content, safety) => {
        const response = { id, role: 'assistant', content, safety };
        setMessages(previous => [...previous.filter(m => m.id !== id), response]);
      });
    } catch (err) {
      setMessages(previous => previous.filter(m => m.id !== id).map(m => m.id === user.id ? { ...m, failed: true } : m));
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }
  function clearChat() {
    if (busy.current) return;
    setMessages([]);
    setMode('auto');
    setError('');
  }
  return { messages, loading, error, sendMessage, mode, setMode, note, saveNote, clearChat };
}
