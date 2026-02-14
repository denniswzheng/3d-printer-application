import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Conversation, Message, CreateConversationInput, SendMessageInput } from '@printconnect/shared';
import { apiGet, apiPost } from '../lib/api';

export function useConversations() {
  return useQuery({
    queryKey: ['conversations'],
    queryFn: () => apiGet<Conversation[]>('/messages/conversations'),
  });
}

export function useMessages(conversationId: string) {
  return useQuery({
    queryKey: ['messages', conversationId],
    queryFn: () => apiGet<Message[]>(`/messages/conversations/${conversationId}/messages`),
    enabled: !!conversationId,
    refetchInterval: 5000, // Poll every 5s for MVP
  });
}

export function useCreateConversation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateConversationInput) =>
      apiPost<Conversation>('/messages/conversations', input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}

export function useSendMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ conversationId, ...input }: SendMessageInput & { conversationId: string }) =>
      apiPost<Message>(`/messages/conversations/${conversationId}/messages`, input),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['messages', vars.conversationId] });
      qc.invalidateQueries({ queryKey: ['conversations'] });
    },
  });
}
