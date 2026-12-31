import { useEffect, useRef, useState } from 'react';
import { conversationWindow, sendSoraMessages } from '../services/soraService';

export default function useSoraChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    // Remove only the retired Sora note, without reading its contents.
    try {
      localStorage.removeItem('sora.note');
    } catch {
      /* Storage disabled. */
    }
  }, []);
  const busy = useRef(false);
  async function sendMessage(text) {
    if (!text.trim() || busy.current) return;
    busy.current = true;
    const user = { id: crypto.randomUUID(), role: 'user', content: text.trim() };
    // Failed sends are visible, but are never passed into the next conversation.
    const active = [...messages.filter((m) => !m.failed), user];
    setMessages((previous) => [...previous, user]);
    setError('');
    setLoading(true);
    const id = crypto.randomUUID();
    const { recent, recap } = conversationWindow(active);
    try {
      await sendSoraMessages(recent, { recap }, (content, safety, page) => {
        const response = { id, role: 'assistant', content, safety, page };
        setMessages((previous) => [...previous.filter((m) => m.id !== id), response]);
      });
    } catch (err) {
      setMessages((previous) =>
        previous
          .filter((m) => m.id !== id)
          .map((m) => (m.id === user.id ? { ...m, failed: true } : m)),
      );
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }
  function clearChat() {
    if (busy.current) return;
    setMessages([]);
    setError('');
  }
  return { messages, loading, error, sendMessage, clearChat };
}
