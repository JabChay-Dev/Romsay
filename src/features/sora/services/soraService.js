export function getSoraChatUrl(baseUrl = '', isProduction = false) {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');
  if (isProduction) {
    try {
      const url = new URL(normalizedBaseUrl);
      if (
        url.protocol !== 'https:' ||
        (typeof window !== 'undefined' && url.origin === window.location.origin)
      ) {
        throw new Error('Invalid production backend URL');
      }
    } catch {
      throw new Error('Sora is not configured. Please contact the site administrator.');
    }
  }
  return `${normalizedBaseUrl}/api/sora/chat`;
}

export async function sendSoraMessages(messages, { recap, accessToken } = {}, update) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55000);
  try {
    const response = await fetch(
      getSoraChatUrl(import.meta.env?.VITE_SORA_API_URL || '', import.meta.env?.PROD),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) },
        body: JSON.stringify({ recap, messages, stream: update ? true : undefined }),
        signal: controller.signal,
      },
    );
    if (response.ok && response.headers?.get('content-type')?.includes('application/x-ndjson')) {
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let pending = '',
        reply = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) throw new Error('The reply was interrupted. Please try again.');
        const lines = (pending + value).split('\n');
        pending = lines.pop();
        for (const line of lines) {
          const event = JSON.parse(line);
          if (event.error) throw new Error(event.error);
          if (event.done && reply.trim()) {
            if (event.page) update(reply, false, event.page);
            return reply;
          }
          if (event.delta) {
            reply += event.delta;
            update(reply);
          }
        }
      }
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new Error(data.error || 'Sora is having trouble connecting. Please try again.');
    if (typeof data.reply !== 'string' || !data.reply.trim())
      throw new Error('Sora returned an empty response. Please try again.');
    update?.(data.reply, data.safety, data.page);
    return data.reply;
  } catch (error) {
    if (error.name === 'AbortError')
      throw new Error('The request took too long. Please try again.');
    if (error instanceof TypeError)
      throw new Error('Could not connect. Check your connection and try again.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

// Keep complete pairs and leave room under Flask's 100 KB request cap.
export function conversationWindow(active) {
  const recent = active.slice(-19).map(({ role, content }) => ({ role, content }));
  const encoder = new TextEncoder();
  while (recent.length > 1 && encoder.encode(JSON.stringify(recent)).length > 78000) {
    recent.splice(0, 2);
  }
  const older = active.slice(0, -recent.length).filter((m) => m.role === 'user');
  const selected = older.length > 10 ? [older[0], ...older.slice(-9)] : older;
  const recap = selected.map((m) => Array.from(m.content).slice(0, 220).join('')).join('\n');
  return { recent, recap };
}
