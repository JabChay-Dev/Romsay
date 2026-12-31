import { useEffect, useRef } from 'react';
import { MessageCircleHeart } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';

export default function ChatWindow({ messages, loading, error, sendMessage }) {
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
      <div ref={messageList} className="sora-messages" aria-live="polite" aria-relevant="additions text">
        {messages.length === 0 ? (
          <div className="sora-welcome">
            <span className="sora-welcome-icon"><MessageCircleHeart size={31} strokeWidth={1.5} aria-hidden="true" /></span>
            <p className="sora-welcome-eyebrow">WELCOME TO SORA</p>
            <h2>A gentle place to begin.</h2>
            <p>Hi, I'm Sora. I'm here to listen, support you, and help you navigate whatever you're feeling. What's on your mind today?</p>
          </div>
        ) : messages.map(message => <ChatMessage key={message.id} message={message} />)}
        {loading && <TypingIndicator />}
      </div>
      {error && <div className="sora-error" role="alert">{error}</div>}
      <ChatInput onSend={sendMessage} loading={loading} />
    </section>
  );
}
