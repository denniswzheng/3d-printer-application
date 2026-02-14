import { useState } from 'react';
import { useConversations, useMessages, useSendMessage } from '../hooks/useMessages';
import { useAuth } from '../context/AuthContext';
import { formatRelativeTime } from '@printconnect/shared';

export default function Messages() {
  const { user } = useAuth();
  const { data: conversations, isLoading } = useConversations();
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const { data: messages } = useMessages(activeConvId || '');
  const sendMessage = useSendMessage();
  const [newMessage, setNewMessage] = useState('');

  const activeConv = conversations?.find((c) => c.id === activeConvId);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConvId) return;
    await sendMessage.mutateAsync({ conversationId: activeConvId, body: newMessage });
    setNewMessage('');
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" /></div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Messages</h1>

      <div className="flex bg-white rounded-lg border border-gray-200 h-[600px]">
        {/* Conversation list */}
        <div className="w-1/3 border-r border-gray-200 overflow-y-auto">
          {!conversations?.length ? (
            <p className="text-gray-500 p-4 text-sm">No conversations yet.</p>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConvId(conv.id)}
                className={`w-full text-left p-4 border-b border-gray-100 hover:bg-gray-50 ${
                  activeConvId === conv.id ? 'bg-primary-50' : ''
                }`}
              >
                <p className="font-medium text-sm">{conv.other_user_name || 'User'}</p>
                <p className="text-xs text-gray-500 truncate">
                  Re: {conv.job_title || 'Job'}
                </p>
                {conv.last_message && (
                  <p className="text-xs text-gray-400 mt-1 truncate">{conv.last_message}</p>
                )}
              </button>
            ))
          )}
        </div>

        {/* Messages panel */}
        <div className="flex-1 flex flex-col">
          {!activeConvId ? (
            <div className="flex-1 flex items-center justify-center text-gray-400">
              Select a conversation
            </div>
          ) : (
            <>
              <div className="p-4 border-b border-gray-200">
                <p className="font-medium">{activeConv?.other_user_name}</p>
                <p className="text-xs text-gray-500">Re: {activeConv?.job_title}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages?.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] rounded-lg px-3 py-2 ${
                      msg.sender_id === user?.id
                        ? 'bg-primary-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}>
                      <p className="text-sm">{msg.body}</p>
                      <p className={`text-xs mt-1 ${
                        msg.sender_id === user?.id ? 'text-primary-200' : 'text-gray-400'
                      }`}>
                        {formatRelativeTime(msg.created_at)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSend} className="p-4 border-t border-gray-200 flex space-x-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
