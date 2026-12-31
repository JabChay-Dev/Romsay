import { useRef, useState } from 'react';
import { sendSoraMessages } from '../services/soraService';

export default function useSoraChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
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
    try {
      const reply = await sendSoraMessages(active.slice(-19).map(({ role, content }) => ({ role, content })));
      setMessages(previous => [...previous, { id: crypto.randomUUID(), role: 'assistant', content: reply }]);
    } catch (err) {
      setMessages(previous => previous.map(m => m.id === user.id ? { ...m, failed: true } : m));
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }
  return { messages, loading, error, sendMessage };
}
