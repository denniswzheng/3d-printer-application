import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useConversations, useMessages, useSendMessage } from '../hooks/useMessages';
import { formatRelativeTime } from '@printconnect/shared';

export default function MessagesScreen() {
  const { user } = useAuth();
  const { data: conversations, isLoading } = useConversations();
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const { data: messages } = useMessages(activeConvId || '');
  const sendMessage = useSendMessage();
  const [newMessage, setNewMessage] = useState('');

  const activeConv = conversations?.find((c) => c.id === activeConvId);

  const handleSend = async () => {
    if (!newMessage.trim() || !activeConvId) return;
    await sendMessage.mutateAsync({ conversationId: activeConvId, body: newMessage });
    setNewMessage('');
  };

  if (activeConvId) {
    return (
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={90}
      >
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActiveConvId(null)}>
            <Text style={styles.backButton}>Back</Text>
          </TouchableOpacity>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.chatName}>{activeConv?.other_user_name}</Text>
            <Text style={styles.chatJob}>Re: {activeConv?.job_title}</Text>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item: msg }) => (
            <View style={[styles.messageBubble, msg.sender_id === user?.id ? styles.myMessage : styles.theirMessage]}>
              <Text style={[styles.messageText, msg.sender_id === user?.id && { color: '#fff' }]}>{msg.body}</Text>
              <Text style={[styles.messageTime, msg.sender_id === user?.id && { color: '#bfdbfe' }]}>{formatRelativeTime(msg.created_at)}</Text>
            </View>
          )}
        />

        <View style={styles.inputRow}>
          <TextInput
            style={styles.messageInput}
            value={newMessage}
            onChangeText={setNewMessage}
            placeholder="Type a message..."
          />
          <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={!newMessage.trim()}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        refreshing={isLoading}
        contentContainerStyle={styles.convList}
        ListEmptyComponent={<Text style={styles.empty}>No conversations yet.</Text>}
        renderItem={({ item: conv }) => (
          <TouchableOpacity style={styles.convItem} onPress={() => setActiveConvId(conv.id)}>
            <Text style={styles.convName}>{conv.other_user_name || 'User'}</Text>
            <Text style={styles.convJob}>Re: {conv.job_title || 'Job'}</Text>
            {conv.last_message && <Text style={styles.convPreview} numberOfLines={1}>{conv.last_message}</Text>}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  convList: { padding: 16 },
  convItem: { backgroundColor: '#fff', padding: 16, borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 8 },
  convName: { fontWeight: '600', fontSize: 16 },
  convJob: { fontSize: 12, color: '#9ca3af' },
  convPreview: { fontSize: 13, color: '#6b7280', marginTop: 4 },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40 },
  chatHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  backButton: { color: '#2563eb', fontWeight: '600' },
  chatName: { fontWeight: '600' },
  chatJob: { fontSize: 12, color: '#9ca3af' },
  messageList: { padding: 16 },
  messageBubble: { maxWidth: '75%', borderRadius: 12, padding: 10, marginBottom: 8 },
  myMessage: { backgroundColor: '#2563eb', alignSelf: 'flex-end' },
  theirMessage: { backgroundColor: '#e5e7eb', alignSelf: 'flex-start' },
  messageText: { fontSize: 14 },
  messageTime: { fontSize: 10, color: '#9ca3af', marginTop: 4 },
  inputRow: { flexDirection: 'row', padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  messageInput: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8 },
  sendButton: { backgroundColor: '#2563eb', borderRadius: 8, paddingHorizontal: 16, justifyContent: 'center' },
  sendText: { color: '#fff', fontWeight: '600' },
});
