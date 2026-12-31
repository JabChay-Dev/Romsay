export function getSoraChatUrl(baseUrl = '', isProduction = false) {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');
  if (isProduction) {
    try {
      const url = new URL(normalizedBaseUrl);
      if (url.protocol !== 'https:' || (typeof window !== 'undefined' && url.origin === window.location.origin)) {
        throw new Error('Invalid production backend URL');
      }
    } catch {
      throw new Error('Sora is not configured. Please contact the site administrator.');
    }
  }
  return `${normalizedBaseUrl}/api/sora/chat`;
}

export async function sendSoraMessages(messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55000);
  try {
    const response = await fetch(getSoraChatUrl(import.meta.env?.VITE_SORA_API_URL || '', import.meta.env?.PROD), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }), signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Sora is having trouble connecting. Please try again.');
    if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Sora returned an empty response. Please try again.');
    return data.reply;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('The request took too long. Please try again.');
    if (error instanceof TypeError) throw new Error('Could not connect. Check your connection and try again.');
    throw error;
  } finally { clearTimeout(timer); }
}
