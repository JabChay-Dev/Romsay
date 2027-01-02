import { useEffect, useRef, useState } from 'react';
import { Camera, ImagePlus, RotateCcw, Trash2 } from 'lucide-react';
import Avatar from '../../components/Avatar';

export default function PhotoEditor({ draft, providerPhoto, busy, choosePhoto, edit }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  const file = useRef(null);
  const preview = draft.hide_provider_photo ? draft.avatar_data : undefined;

  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  function close() {
    setOpen(false);
    trigger.current.focus();
  }

  function pick() {
    close();
    file.current.click();
  }

  return (
    <div className="photo-editor" ref={container}
      onPointerEnter={event => { if (!busy && event.pointerType === 'mouse') setOpen(true); }}
      onPointerLeave={() => { if (!container.current.contains(document.activeElement)) setOpen(false); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}
      onKeyDown={event => { if (event.key === 'Escape') close(); }}>
      <button className="photo-trigger" type="button" ref={trigger} disabled={busy}
        aria-label="Edit profile photo" onClick={pick}>
        <Avatar preview={preview} />
      </button>
      <button className="photo-options-trigger" type="button" disabled={busy}
        aria-label="Photo options" aria-expanded={open} onClick={() => setOpen(true)}>
        <Camera size={17} aria-hidden="true" />
      </button>
      <input hidden type="file" ref={file} accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
      {open && (
        <div className="photo-options">
          <div>
            <button type="button" onClick={pick}>
              <ImagePlus size={17} />Change photo
            </button>
            {(draft.avatar_data || (!draft.hide_provider_photo && providerPhoto)) &&
              <button type="button" onClick={() => {
                close();
                edit({ avatar_data: null, hide_provider_photo: true });
              }}><Trash2 size={17} />Remove photo</button>}
            {draft.hide_provider_photo && providerPhoto &&
              <button type="button" onClick={() => {
                close();
                edit({ avatar_data: null, hide_provider_photo: false });
              }}><RotateCcw size={17} />Use Google photo</button>}
          </div>
        </div>
      )}
    </div>
  );
}
