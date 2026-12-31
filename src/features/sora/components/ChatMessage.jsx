import { MessageCircleHeart } from 'lucide-react';
export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  return <div className={`sora-message-row ${isUser ? 'sora-message-row--user' : ''}`}>
    {!isUser && <span className="sora-message-avatar"><MessageCircleHeart size={17} aria-hidden="true" /></span>}
    <div className="sora-message-group"><span className="sora-message-label">{isUser ? 'You' : 'Sora'}</span><p className={`sora-bubble ${isUser ? 'sora-bubble--user' : ''}`}>{message.content}</p>{message.failed && <span className="sora-failed">Not sent</span>}</div>
  </div>;
}
