import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import Tag from '../components/Tag';
import PrimaryButton from '../components/PrimaryButton';
import { palette } from '../theme/colors';
import { ChatMessage, sendChatMessage } from '../services/chat';

const quickPrompts = [
  'Aide-moi à préparer mon trajet de nuit',
  'Quels conseils pour voyager avec des enfants ?',
  'Que faire en cas de panne sur l’autoroute ?',
  'Comment rester vigilant pendant un long trajet ?',
];

type Props = {
  route?: {
    params?: {
      preset?: string;
    };
  };
};

export default function AssistantScreen({ route }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Je suis ton coach sécurité routière. Pose ta question et je réponds en listes claires, sans encourager de conduite illégale.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMessage: ChatMessage = { id: `user-${Date.now()}`, role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    try {
      setLoading(true);
      const reply = await sendChatMessage([...messages, userMessage], text.trim());
      setMessages((prev) => [...prev, reply]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { id: `error-${Date.now()}`, role: 'assistant', content: 'Erreur : impossible de répondre pour le moment.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (route?.params?.preset) {
      handleSend(route.params.preset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route?.params?.preset]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <SectionTitle label="Assistant IA SafeRoad" />
        <Card style={styles.card}>
          <Text style={styles.text}>
            Chat IA (coach sécurité routière). Réponses en listes, orientées prévention et repos. Aucune tolérance pour conduite illégale ou dangereuse.
          </Text>
        </Card>

        <Card>
          <SectionTitle label="Conversation" />
          <FlatList
            data={messages}
            keyExtractor={(item) => item.id}
            style={styles.list}
            renderItem={({ item }) => (
              <View style={[styles.bubble, item.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant]}>
                <Text style={styles.bubbleRole}>{item.role === 'user' ? 'Toi' : 'SafeRoad IA'}</Text>
                <Text style={styles.bubbleText}>{item.content}</Text>
              </View>
            )}
          />
          {loading && (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={palette.primary} />
              <Text style={styles.loadingText}>L’IA rédige…</Text>
            </View>
          )}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Pose ta question sécurité…"
              placeholderTextColor={palette.muted}
            />
            <PrimaryButton label="Envoyer" onPress={() => handleSend(input)} />
          </View>
        </Card>

        <Card>
          <SectionTitle label="Prompts suggérés" />
          <View style={styles.tags}>
            {quickPrompts.map((prompt) => (
              <Tag key={prompt} label={prompt} onPress={() => handleSend(prompt)} />
            ))}
          </View>
        </Card>
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  text: { color: palette.text, lineHeight: 20 },
  tags: { flexDirection: 'row', flexWrap: 'wrap' },
  list: { maxHeight: 320, marginBottom: 8 },
  bubble: {
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: palette.border,
  },
  bubbleUser: { backgroundColor: '#1C2533' },
  bubbleAssistant: { backgroundColor: '#0F1725' },
  bubbleRole: { color: palette.muted, fontSize: 12, marginBottom: 4 },
  bubbleText: { color: palette.text, lineHeight: 20 },
  inputRow: { gap: 8 },
  input: {
    backgroundColor: '#1C2533',
    borderRadius: 10,
    padding: 12,
    color: palette.text,
    borderWidth: 1,
    borderColor: palette.border,
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  loadingText: { color: palette.text },
});
