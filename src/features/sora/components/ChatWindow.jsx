import { useEffect, useRef } from 'react';
import { MessageCircleHeart } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({ messages, loading, error, sendMessage, mode, setMode, note, saveNote, clearChat }) {
  const messageList = useRef(null);
  useEffect(() => {
    const list = messageList.current;
    if (list && (messages.length || loading)) list.scrollTo({ top: list.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages, loading]);
  useEffect(() => {
    const list = messageList.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => { list.scrollTop = list.scrollHeight; });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="sora-chat" aria-label="Chat with Sora">
      <div className="sora-chat-header"><span className="sora-avatar"><MessageCircleHeart size={20} aria-hidden="true" /></span><div><strong>Sora</strong><span>Your space to talk</span></div><span className="sora-private-label">Here with you</span></div>
      <div className="sora-tools">
        <label>Mode <select value={mode} disabled={loading} onChange={e => setMode(e.target.value)}>
          {Object.entries({ auto: 'Auto', listen: 'Just listen', reflect: 'Reflect', guide: 'Guidance', comfort: 'Comfort', casual: 'Friendly check-in', safety: 'Safety check' })
            .map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select></label>
        <details>
          <summary>Memory · {note ? 'On' : 'Off'}</summary>
          <form key={note} onSubmit={e => { e.preventDefault(); saveNote(e.target.elements.preference.value.trim()); }}>
            <label>What should Sora remember?
              <textarea name="preference" maxLength={500} defaultValue={note} placeholder="I prefer short replies." />
            </label>
            <p>Only this note stays in this browser. Anyone using this profile can read it. Saved notes go to Gemini with each message. Avoid sensitive details.</p>
            <button disabled={loading}>Save note</button>
            <button type="button" disabled={loading || !note} onClick={() => saveNote('')}>Delete note</button>
          </form>
        </details>
        <button disabled={loading || !messages.length} onClick={clearChat}>Clear chat</button>
      </div>
      <div ref={messageList} className="sora-messages" aria-live="polite" aria-relevant="additions text">
        {messages.length === 0 ? (
          <div className="sora-welcome">
            <span className="sora-welcome-icon"><MessageCircleHeart size={31} strokeWidth={1.5} aria-hidden="true" /></span>
            <p className="sora-welcome-eyebrow">WELCOME TO SORA</p>
            <h2>A gentle place to begin.</h2>
            <p>Hi, I'm Sora. I'm here for mental wellness conversations only. We can talk about your day, your feelings, or ways to cope. What's on your mind?</p>
          </div>
        ) : messages.map(message => <ChatMessage key={message.id} message={message} />)}
        {loading && messages.at(-1)?.role === 'user' && <TypingIndicator />}
      </div>
      {error && <div className="sora-error" role="alert">{error}</div>}
      <ChatInput onSend={sendMessage} loading={loading} />
    </section>
  );
}
