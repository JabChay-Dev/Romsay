import { useEffect, useRef, useState } from 'react';
import { MessageCircleHeart, X } from 'lucide-react';
import ChatWindow from './ChatWindow';
import useSoraChat from '../hooks/useSoraChat';
import '../styles/sora.css';
import { useAuth } from '../../../auth/AuthContext';

export default function SoraWidget() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return (
    <aside className="sora-widget" aria-label="Sora AI">
      <a className="sora-launch" href="/sora"><MessageCircleHeart aria-hidden="true" />Sora AI</a>
    </aside>
  );
  return <SignedInSoraWidget />;
}

function SignedInSoraWidget() {
  const chat = useSoraChat();
  const [open, setOpen] = useState(false);
  const launcher = useRef(null);

  const panel = useRef(null);
  useEffect(() => {
    if (open) panel.current.querySelector('input')?.focus({ preventScroll: true });
  }, [open]);

  function close() {
    setOpen(false);
    requestAnimationFrame(() => launcher.current?.focus({ preventScroll: true }));
  }

  return (
    <aside
      className="sora-widget"
      aria-label="Sora AI"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') close();
      }}
    >
      <button
        className="sora-launch"
        ref={launcher}
        aria-expanded={open}
        aria-controls="sora-panel"
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X aria-hidden="true" /> : <MessageCircleHeart aria-hidden="true" />}
        {open ? 'Close chat' : 'Sora AI'}
      </button>
      <div ref={panel} hidden={!open} id="sora-panel" role="dialog" aria-label="Sora AI chat">
        <ChatWindow {...chat} onClose={close} />
        <p className="sora-disclosure">
          AI chat via Google Gemini. For urgent help, contact local emergency services.
        </p>
      </div>
    </aside>
  );
}
