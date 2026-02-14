export interface Conversation {
  id: string;
  job_id: string;
  requester_id: string;
  printer_owner_id: string;
  created_at: string;
  updated_at: string;
  job_title?: string;
  other_user_name?: string;
  last_message?: string;
  last_message_at?: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  sender_name?: string;
}

export interface CreateConversationInput {
  job_id: string;
  printer_owner_id: string;
}

export interface SendMessageInput {
  body: string;
}
