// App.tsx
import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useChatStore } from './src/store/chatStore';
import ChatMessage from './src/components/ChatMessage';
import EndChatOverlay from './src/components/EndChatOverlay';
import { Message } from './src/types/chat';
import { API_PROVIDER, API_KEY, HF_MODEL } from './src/config';
import { getAIResponse } from './src/services/aiService';

const App = () => {
  const { messages, replyingTo, clearReply } = useChatStore();
  const addMessage = useChatStore((state) => state.addMessage);
  const [showEndOverlay, setShowEndOverlay] = useState<boolean>(false);
  const [inputText, setInputText] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Find the text of the message being replied to
  const replyMessage = messages.find((m) => m.id === replyingTo);

  const renderItem = ({ item }: { item: Message }) => (
    <ChatMessage message={item} />
  );

  const sendMessage = async () => {
    const text = inputText?.trim();
    if (!text || isSending) return;
    setIsSending(true);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      timestamp: Date.now(),
      type: 'text'
    };

    try {
      addMessage(userMsg);
      setInputText('');

      // Call AI provider
      const aiText = await getAIResponse(API_PROVIDER, API_KEY, text, { hfModel: HF_MODEL });

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai_astrologer',
        text: aiText,
        timestamp: Date.now(),
        type: 'ai',
        hasFeedback: true
      };

      addMessage(aiMsg);
    } catch (err: any) {
      const errMsg: Message = {
        id: (Date.now() + 2).toString(),
        sender: 'system',
        text: `Error communicating with AI: ${err?.message || 'unknown error'}`,
        timestamp: Date.now(),
        type: 'event'
      };
      addMessage(errMsg);
    } finally {
      setIsSending(false);
    }
  };

  return (
    // Crucial: Must wrap the app for gesture handler to work properly
    <GestureHandlerRootView style={styles.flex1}>
      <SafeAreaView style={styles.container}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Astrologer Vikram 🌙</Text>
          <TouchableOpacity
            style={styles.endChatButton}
            onPress={() => setShowEndOverlay(true)}
          >
            <Text style={styles.endChatText}>End Chat</Text>
          </TouchableOpacity>
        </View>

        {/* Chat List */}
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          inverted={false} // Depending on your preference for chat flow
        />

        {/* Reply Preview UI */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.inputAreaWrapper}
        >
          {replyingTo && replyMessage && (
            <View style={styles.replyPreview}>
              <View style={styles.replyContent}>
                <Text style={styles.replyLabel}>Replying to {replyMessage.sender}</Text>
                <Text style={styles.replyText} numberOfLines={1}>{replyMessage.text}</Text>
              </View>
              <TouchableOpacity onPress={clearReply} style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Input Box */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Type a message..."
              value={inputText}
              onChangeText={setInputText}
              placeholderTextColor="#999"
            />
            <TouchableOpacity
              style={[styles.sendButton, (isSending || inputText.trim() === '') && styles.sendButtonDisabled]}
              onPress={sendMessage}
              disabled={isSending || inputText.trim() === ''}
            >
              <Text style={styles.sendText}>{isSending ? '...' : 'Send'}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>

        {/* Full-Screen Overlay */}
        {showEndOverlay && (
          <EndChatOverlay onDismiss={() => setShowEndOverlay(false)} />
        )}

      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  endChatButton: { backgroundColor: '#FF3B30', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  endChatText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  listContent: { paddingVertical: 16 },
  inputAreaWrapper: { backgroundColor: '#FFF', borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  replyPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F0F0F0',
    borderLeftWidth: 4,
    borderLeftColor: '#6200EE'
  },
  replyContent: { flex: 1, paddingRight: 8 },
  replyLabel: { fontSize: 12, fontWeight: 'bold', color: '#6200EE', marginBottom: 2 },
  replyText: { fontSize: 14, color: '#666' },
  cancelButton: { padding: 8 },
  cancelText: { color: '#FF3B30', fontWeight: 'bold' },
  inputContainer: { flexDirection: 'row', padding: 12, alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#F0F0F0', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, color: '#000' },
  sendButton: { marginLeft: 12, backgroundColor: '#6200EE', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20 },
  sendText: { color: '#FFF', fontWeight: 'bold' }
  , sendButtonDisabled: { backgroundColor: '#9C7AE3', opacity: 0.7 }
});

export default App;