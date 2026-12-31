export function getSoraChatUrl(baseUrl = '') {
  return `${baseUrl.trim().replace(/\/+$/, '')}/api/sora/chat`;
}

export async function sendSoraMessages(messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 55000);
  try {
    const response = await fetch(getSoraChatUrl(import.meta.env?.VITE_SORA_API_URL || ''), {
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
