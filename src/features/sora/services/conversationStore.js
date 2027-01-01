import { supabase } from '../../../auth/supabase';

function check(result) { if (result.error) throw result.error; return result.data; }
export async function getConversation(userId) {
  let existing = check(await supabase.from('romsay_conversations').select('id').eq('user_id', userId).maybeSingle());
  if (existing) return existing.id;
  const created = await supabase.from('romsay_conversations').insert({ user_id: userId }).select('id').single();
  if (!created.error) return created.data.id;
  // Another tab may have created the same user's conversation concurrently.
  existing = check(await supabase.from('romsay_conversations').select('id').eq('user_id', userId).maybeSingle());
  if (existing) return existing.id;
  throw created.error;
}
export async function loadMessages(conversationId) {
  const rows = [];
  const batchSize = 500;
  for (let offset = 0; ; offset += batchSize) {
    const batch = check(await supabase.from('romsay_messages').select('id,role,content,status,safety,page').eq('conversation_id', conversationId).order('created_at').order('id').range(offset, offset + batchSize - 1));
    rows.push(...batch);
    if (batch.length < batchSize) break;
  }
  return rows.map(row => ({ ...row, failed: row.status !== 'complete' }));
}
export async function saveMessage(conversationId, message) {
  check(await supabase.from('romsay_messages').insert({ id: message.id, conversation_id: conversationId, role: message.role, content: message.content, status: message.status || 'complete', safety: !!message.safety, page: message.page || null }));
}
export async function setMessageStatus(id, conversationId, status) {
  check(await supabase.from('romsay_messages').update({ status }).eq('id', id).eq('conversation_id', conversationId).select('id').single());
}
export async function clearMessages(conversationId) {
  check(await supabase.from('romsay_messages').delete().eq('conversation_id', conversationId));
}
