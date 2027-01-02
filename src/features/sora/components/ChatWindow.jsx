import { useEffect, useRef } from 'react';
import { Maximize2, MessageCircleHeart, X } from 'lucide-react';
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
        {onClose ? <strong>Sora</strong> : <h1>Sora AI</h1>}
        {onClose ? (
          <a className="sora-clear sora-fullscreen" href="/sora">
            <Maximize2 size={15} aria-hidden="true" /> Fullscreen
          </a>
        ) : (
          <button className="sora-clear" disabled={loading || !messages.length} onClick={clearChat}>
            Clear chat
          </button>
        )}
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
            <h2>What&rsquo;s on your mind?</h2>
            <p>Write in Khmer or English.</p>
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
