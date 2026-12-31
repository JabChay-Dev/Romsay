import { ArrowUpRight, MessageCircleHeart } from 'lucide-react';
const pages = new Map([
  ['about', ['/#about', 'About Romsay', 'អំពី Romsay']],
  ['how', ['/#how-it-works', 'How it works', 'របៀបប្រើប្រាស់']],
  ['features', ['/#features', 'Explore features', 'មើលមុខងារ']],
  ['support', ['/support', 'Find professional support', 'ស្វែងរកជំនួយនៅកម្ពុជា']],
]);

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const page = !isUser && pages.get(message.safety ? 'support' : message.page);
  const khmer = /[ក-៿]/.test(message.content);
  return (
    <div className={`sora-message-row ${isUser ? 'sora-message-row--user' : ''}`}>
      {!isUser && (
        <span className="sora-message-avatar">
          <MessageCircleHeart size={17} aria-hidden="true" />
        </span>
      )}
      <div className="sora-message-group">
        <span className="sora-message-label">{isUser ? 'You' : 'Sora'}</span>
        <p className={`sora-bubble ${isUser ? 'sora-bubble--user' : ''}`}>{message.content}</p>
        {page && (
          <a className="sora-action" href={page[0]} target="_blank" rel="noreferrer">
            {page[khmer ? 2 : 1]} <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        )}
        {message.failed && <span className="sora-failed">Reply unavailable</span>}
      </div>
    </div>
  );
}
