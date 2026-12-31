import { useEffect, useRef } from 'react';
import { MessageCircleHeart, X } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

export default function ChatWindow({ messages, loading, error, sendMessage, clearChat, onClose }) {
  const messageList = useRef(null);
  useEffect(() => {
    const list = messageList.current;
    if (list && (messages.length || loading))
      list.scrollTo({
        top: list.scrollHeight,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      });
  }, [messages, loading]);
  useEffect(() => {
    const list = messageList.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      list.scrollTop = list.scrollHeight;
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="sora-chat" aria-label="Chat with Sora">
      <div className="sora-chat-header">
        <span className="sora-avatar">
          <MessageCircleHeart size={20} aria-hidden="true" />
        </span>
        <div>
          <strong>Sora</strong>
          <span>Your space to talk</span>
        </div>
        <button className="sora-clear" disabled={loading || !messages.length} onClick={clearChat}>
          Clear chat
        </button>
        {onClose && (
          <button className="sora-dismiss" onClick={onClose} aria-label="Minimize chat">
            <X size={20} />
          </button>
        )}
      </div>
      <div
        ref={messageList}
        className="sora-messages"
        aria-live="polite"
        aria-relevant="additions text"
      >
        {messages.length === 0 ? (
          <div className="sora-welcome">
            <span className="sora-welcome-icon">
              <MessageCircleHeart size={31} strokeWidth={1.5} aria-hidden="true" />
            </span>
            <p className="sora-welcome-eyebrow">WELCOME TO SORA</p>
            <h2>A gentle place to begin.</h2>
            <p>
              Hi, I'm Sora. We can talk about how you're feeling, or I can help you find your way
              around Romsay. What's on your mind?
            </p>
          </div>
        ) : (
          messages.map((message) => <ChatMessage key={message.id} message={message} />)
        )}
        {loading && messages.at(-1)?.role === 'user' && <TypingIndicator />}
      </div>
      {error && (
        <div className="sora-error" role="alert">
          {error}
        </div>
      )}
      <ChatInput onSend={sendMessage} loading={loading} />
    </section>
  );
}

function TypingIndicator() {
  return (
    <div className="sora-typing" role="status">
      <span className="sora-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>{' '}
      Sora is thinking…
    </div>
  );
}
