import { MessageCircleHeart } from 'lucide-react';
export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  return <div className={`sora-message-row ${isUser ? 'sora-message-row--user' : ''}`}>
    {!isUser && <span className="sora-message-avatar"><MessageCircleHeart size={17} aria-hidden="true" /></span>}
    <div className="sora-message-group"><span className="sora-message-label">{isUser ? 'You' : 'Sora'}</span><p className={`sora-bubble ${isUser ? 'sora-bubble--user' : ''}`}>{message.content}</p>{message.safety && <a href="/support" target="_blank" rel="noreferrer">Find support in Cambodia · ស្វែងរកជំនួយ</a>}{message.failed && <span className="sora-failed">Reply unavailable</span>}</div>
  </div>;
}
