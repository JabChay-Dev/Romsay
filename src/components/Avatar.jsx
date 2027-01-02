import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';

export default function Avatar() {
  const { user, displayName } = useAuth();
  const [failedUrl, setFailedUrl] = useState(null);
  const url = user.user_metadata?.avatar_url;
  return url && url !== failedUrl ? (
    <img className="account-avatar" src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailedUrl(url)} />
  ) : (
    <b className="account-avatar" aria-hidden="true">
      {displayName.charAt(0).toUpperCase()}
    </b>
  );
}
