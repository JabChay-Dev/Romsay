import { useRef } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import Avatar from '../../components/Avatar';

export default function PhotoEditor({ draft, providerPhoto, busy, choosePhoto, edit }) {
  const trigger = useRef(null);
  const file = useRef(null);
  const preview = draft.hide_provider_photo ? draft.avatar_data : undefined;
  const hasPhoto = draft.avatar_data || (!draft.hide_provider_photo && providerPhoto);

  function remove() {
    edit({ avatar_data: null, hide_provider_photo: true });
    trigger.current.focus();
  }

  return (
    <div className="photo-editor">
      <button className="photo-trigger" type="button" ref={trigger} disabled={busy}
        aria-label="Edit profile photo" title="Choose a photo" onClick={() => file.current.click()}>
        <Avatar preview={preview} />
        {!hasPhoto && <span className="photo-badge"><Camera size={17} aria-hidden="true" /></span>}
      </button>
      {hasPhoto && (
        <button className="photo-badge" type="button" disabled={busy}
          aria-label="Remove photo" title="Remove photo" onClick={remove}>
          <Trash2 size={16} aria-hidden="true" />
        </button>
      )}
      <input hidden type="file" ref={file} accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} />
    </div>
  );
}
