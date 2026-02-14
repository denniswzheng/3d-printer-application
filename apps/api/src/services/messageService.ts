import { supabase } from '../config/supabase.js';
import type { Conversation, Message, CreateConversationInput, SendMessageInput } from '@printconnect/shared';
import { AppError } from '../middleware/errorHandler.js';

export async function getConversations(userId: string) {
  const { data, error } = await supabase
    .from('conversations')
    .select('*, jobs(title)')
    .or(`requester_id.eq.${userId},printer_owner_id.eq.${userId}`)
    .order('updated_at', { ascending: false });

  if (error) throw error;

  // Get last message and other user's name for each conversation
  const conversations = await Promise.all(
    (data || []).map(async (conv: any) => {
      const otherUserId = conv.requester_id === userId ? conv.printer_owner_id : conv.requester_id;

      const [{ data: otherUser }, { data: lastMsg }] = await Promise.all([
        supabase.from('users').select('display_name').eq('id', otherUserId).single(),
        supabase
          .from('messages')
          .select('body, created_at')
          .eq('conversation_id', conv.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single(),
      ]);

      return {
        ...conv,
        job_title: conv.jobs?.title,
        other_user_name: otherUser?.display_name,
        last_message: lastMsg?.body,
        last_message_at: lastMsg?.created_at,
        jobs: undefined,
      } as Conversation;
    })
  );

  return conversations;
}

export async function createConversation(userId: string, input: CreateConversationInput) {
  // Check if conversation already exists
  const { data: existing } = await supabase
    .from('conversations')
    .select('*')
    .eq('job_id', input.job_id)
    .or(`and(requester_id.eq.${userId},printer_owner_id.eq.${input.printer_owner_id}),and(requester_id.eq.${input.printer_owner_id},printer_owner_id.eq.${userId})`);

  if (existing && existing.length > 0) {
    return existing[0] as Conversation;
  }

  const { data, error } = await supabase
    .from('conversations')
    .insert({
      job_id: input.job_id,
      requester_id: userId,
      printer_owner_id: input.printer_owner_id,
    })
    .select()
    .single();

  if (error) throw error;
  return data as Conversation;
}

export async function getMessages(conversationId: string, userId: string) {
  // Verify user is part of conversation
  const { data: conv } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', conversationId)
    .or(`requester_id.eq.${userId},printer_owner_id.eq.${userId}`)
    .single();

  if (!conv) throw new AppError(403, 'Not part of this conversation');

  const { data, error } = await supabase
    .from('messages')
    .select('*, users!messages_sender_id_fkey(display_name)')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data || []).map((row: any) => ({
    ...row,
    sender_name: row.users?.display_name,
    users: undefined,
  })) as Message[];
}

export async function sendMessage(conversationId: string, senderId: string, input: SendMessageInput) {
  // Verify user is part of conversation
  const { data: conv } = await supabase
    .from('conversations')
    .select('*')
    .eq('id', conversationId)
    .or(`requester_id.eq.${senderId},printer_owner_id.eq.${senderId}`)
    .single();

  if (!conv) throw new AppError(403, 'Not part of this conversation');

  const { data, error } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: senderId,
      body: input.body,
    })
    .select()
    .single();

  if (error) throw error;

  // Update conversation timestamp
  await supabase
    .from('conversations')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', conversationId);

  return data as Message;
}
