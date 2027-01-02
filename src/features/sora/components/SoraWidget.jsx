import { useEffect, useRef, useState } from 'react';
import { MessageCircleHeart, X } from 'lucide-react';
import ChatWindow from './ChatWindow';
import useSoraChat from '../hooks/useSoraChat';
import '../styles/sora.css';
import { useAuth } from '../../../auth/AuthContext';

function AccountChat({ onClose }) {
  const chat = useSoraChat();
  return <ChatWindow {...chat} onClose={onClose} />;
}

export default function SoraWidget() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const launcher = useRef(null);

  const panel = useRef(null);
  useEffect(() => {
    if (!open) return;
    const target = panel.current.querySelector('input, .sora-action') || panel.current;
    target.focus({ preventScroll: true });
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
      <div ref={panel} tabIndex={-1} hidden={!open} id="sora-panel" role="dialog" aria-label="Sora AI chat">
        {user ? (
          <AccountChat key={user.id} onClose={close} />
        ) : (
          <section className="sora-chat">
            <div className="sora-chat-header">
              <span className="sora-avatar"><MessageCircleHeart size={20} aria-hidden="true" /></span>
              <strong>Sora AI</strong>
              <button className="sora-dismiss" onClick={close} aria-label="Minimize chat">
                <X size={20} />
              </button>
            </div>
            <div className="sora-preview">
              <p>Hi, I&rsquo;m Sora. What&rsquo;s on your mind today? You can talk to me in Khmer or English.</p>
              {!loading && <a className="sora-action" href="/login?next=%2Fsora">Log in to chat</a>}
            </div>
          </section>
        )}
        <p className="sora-disclosure">
          For urgent help, contact local emergency services.
        </p>
      </div>
    </aside>
  );
}
