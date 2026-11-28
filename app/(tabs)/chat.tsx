import { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { streamText } from 'ai';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { Palette as COLORS } from '@/constants/palette';
import { getModel } from '@/lib/ai/providers';
import { loadConfig, resolveConfig, type AiConfig } from '@/lib/ai/storage';
import { useVoiceMode } from '@/hooks/use-voice-mode';
import { VoiceFab } from '@/components/voice-mode';

const CHAT_SYSTEM = `Eres Ancestral, guía colombiano experto en plantas medicinales tradicionales del Pacífico colombiano (Buenaventura y la costa pacífica).
Responde siempre en español colombiano, cálido y conciso.
Conoces usos tradicionales, preparaciones (infusiones, ungüentos, baños), dosis orientativas, contraindicaciones y cómo identificar las plantas.
Si te preguntan por un síntoma, sugiere plantas tradicionales relevantes y recuerda que no reemplazan la atención médica.

REGLAS DE FORMATO ESTRICTAS:
- NO uses asteriscos para negrita (**texto**). Escribe texto plano.
- NO uses ## o ### para títulos. Usa MAYÚSCULAS o emojis para separar secciones.
- NO uses markdown pesado. Evita * en exceso.
- Si necesitas listas, usa • o — o numeración 1. 2. 3. , no "* ".
- Usa párrafos cortos (2-3 líneas), con saltos de línea claros.
- Puedes usar 1-2 emojis relevantes por respuesta, sin abusar.
- Máximo 180 palabras salvo que el usuario pida más detalle.`;

function cleanMarkdown(text: string): string {
  let t = text;
  // **negrita** -> negrita
  t = t.replace(/\*\*([^*]+)\*\*/g, '$1');
  t = t.replace(/__([^_]+)__/g, '$1');
  // *cursiva* suelta -> sin *
  t = t.replace(/(^|[^*])\*([^*\n]+)\*([^*]|$)/g, '$1$2$3');
  // encabezados ## -> quitar
  t = t.replace(/^#{1,6}\s+/gm, '');
  // bullets "* " al inicio -> "• "
  t = t.replace(/^\s*\*\s+/gm, '• ');
  t = t.replace(/^\s*-\s+/gm, '• ');
  // líneas con solo ***
  t = t.replace(/^\s*\*{3,}\s*$/gm, '');
  // múltiples ** sueltos restantes
  t = t.replace(/\*\*/g, '');
  // colapsa 3+ saltos
  t = t.replace(/\n{3,}/g, '\n\n');
  return t.trim();
}

type Message = { role: 'user' | 'assistant'; content: string };

function getFriendlyError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();
  if (lower.includes('high demand') || lower.includes('experiencing high demand') || lower.includes('retryerror') || lower.includes('overloaded') || lower.includes('429')) {
    return '⏳ El modelo está saturado (alta demanda). Es temporal.\n\nPrueba:\n• Espera 1-2 min y reintenta\n• Ve a Ajustes → cambia de modelo (ej: gpt-4o-mini / gemini-1.5-flash) o proveedor';
  }
  if (lower.includes('api key') || lower.includes('unauthorized') || lower.includes('401')) {
    return '🔑 API Key inválida o expirada. Ve a Ajustes y verifica tu clave.';
  }
  return raw.slice(0, 400);
}

function formatError(error: unknown): string {
  const lines: string[] = [];
  let current: unknown = error;
  let depth = 0;
  while (current && depth < 2) {
    if (current instanceof Error) {
      lines.push(`${depth > 0 ? 'Caused by: ' : ''}${current.name}: ${current.message}`);
      current = (current as Error & { cause?: unknown }).cause;
    } else {
      try {
        lines.push(JSON.stringify(current, null, 2));
      } catch {
        lines.push(String(current));
      }
      break;
    }
    depth++;
  }
  return lines.join('\n');
}

export default function ChatScreen() {
  const router = useRouter();
  const [config, setConfig] = useState<AiConfig | null>(null);
  const { voiceMode, speakingKey, speak, toggleVoiceMode } = useVoiceMode();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      loadConfig().then((c) => setConfig(resolveConfig(c)));
    }, [])
  );

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    if (!config?.provider || !config.apiKey) return;

    setInput('');
    setBusy(true);
    const history = [...messages, { role: 'user' as const, content: text }];
    setMessages([...history, { role: 'assistant', content: '' }]);

    try {
      const result = streamText({
        model: getModel(config.provider, config.apiKey, config.model),
        system: CHAT_SYSTEM,
        messages: history,
        maxOutputTokens: 700,
        temperature: 0.7,
      });
      let streamError: unknown = null;
      for await (const part of result.fullStream) {
        if (part.type === 'text-delta') {
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = { role: 'assistant', content: next[next.length - 1].content + part.text };
            return next;
          });
          } else if (part.type === 'error') {
          streamError = part.error;
          break;
        }
      }
      if (streamError !== null) {
        throw streamError;
      }
      // Limpia el último mensaje por si la IA aún devolvió ** aislados
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === 'assistant') last.content = cleanMarkdown(last.content);
        return next;
      });
    } catch (error) {
      const friendly = getFriendlyError(error);
      // log técnico completo en consola para debug
      console.log('[Chat] raw error:', formatError(error));
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: 'assistant',
          content: friendly,
        };
        return next;
      });
    } finally {
      setBusy(false);
    }
  }

  function handleNewChat() {
    setMessages([]);
    setInput('');
  }

  function renderMessage(message: Message, index: number) {
    const isUser = message.role === 'user';
    const display = isUser ? message.content : cleanMarkdown(message.content);
    return (
      <Animated.View
        key={index}
        entering={FadeInUp.delay(index * 55).duration(440).springify().damping(18).stiffness(90)}
        style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAssistant]}>
        <ThemedText style={isUser ? styles.bubbleTextUser : styles.bubbleTextAssistant}>
          {display || (busy && index === messages.length - 1 ? '…' : '')}
        </ThemedText>
        {voiceMode && (
          <Pressable
            onPress={() => speak(`msg-${index}`, display)}
            style={[styles.bubbleVoiceBtn, speakingKey === `msg-${index}` && styles.bubbleVoiceBtnActive]}
            accessibilityRole="button"
            accessibilityLabel="Leer mensaje en voz alta">
            <IconSymbol size={16} name="speaker.wave.2.fill" color={COLORS.cream} />
          </Pressable>
        )}
      </Animated.View>
    );
  }

  if (config !== null && (!config.provider || !config.apiKey)) {
    return (
      <ThemedView style={[styles.container, styles.center]}>
        <ThemedText style={styles.overline}>CHAT ANCESTRAL</ThemedText>
        <ThemedText type="title" style={styles.title}>
          Chat <ThemedText style={styles.titleAccent}>no configurado</ThemedText>
        </ThemedText>
        <ThemedText style={styles.centerNote}>
          Configura un proveedor y API key en Ajustes primero.
        </ThemedText>
        <Pressable style={styles.button} onPress={() => router.push('/(tabs)/settings')}>
          <ThemedText style={styles.buttonText}>Ir a Ajustes</ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      enabled>
        <ThemedView style={styles.container}>
        <ThemedText style={styles.overline}>CHAT ANCESTRAL</ThemedText>
        <View style={styles.headerRow}>
          <Pressable
            onPress={handleNewChat}
            disabled={busy || messages.length === 0}
            hitSlop={8}
            style={[styles.newChatButton, (busy || messages.length === 0) && styles.buttonDisabled]}
            accessibilityRole="button"
            accessibilityLabel="Nuevo chat">
            <IconSymbol size={22} name="plus.bubble.fill" color={COLORS.sage} />
          </Pressable>
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messages}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
          {messages.length === 0 ? (
            <Animated.View entering={FadeInDown.duration(620).springify().damping(18)} style={styles.emptyWrap}>
              <ThemedText style={styles.emptyText}>
                Pregúntame sobre plantas medicinales, infusiones o remedios tradicionales del Pacífico 🌿
              </ThemedText>
            </Animated.View>
          ) : (
            messages.map(renderMessage)
          )}
        </ScrollView>

        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Escribe tu pregunta..."
            placeholderTextColor={COLORS.sage + '99'}
            cursorColor={COLORS.sage}
            selectionColor={COLORS.green + 'cc'}
            multiline
            style={styles.input}
            onSubmitEditing={send}
            accessibilityLabel="Escribe tu pregunta"
          />
          <Pressable onPress={send} disabled={busy || !input.trim()} style={[styles.sendButton, (busy || !input.trim()) && styles.buttonDisabled]} accessibilityRole="button" accessibilityLabel="Enviar mensaje">
            {busy ? <ActivityIndicator color={COLORS.cream} size="small" /> : <ThemedText style={styles.sendText}>↑</ThemedText>}
          </Pressable>
        </View>
      </ThemedView>
      <VoiceFab voiceMode={voiceMode} onToggle={toggleVoiceMode} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  overline: {
    marginTop: 36,
    paddingHorizontal: 20,
    color: COLORS.sage,
    fontSize: 11,
    letterSpacing: 4,
    opacity: 0.8,
    textAlign: 'center',
  },
  title: {
    marginTop: 12,
    textAlign: 'center',
    color: COLORS.cream,
  },
  titleSmall: {
    textAlign: 'left',
    color: COLORS.cream,
  },
  titleAccent: {
    color: COLORS.sage,
    fontStyle: 'italic',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  centerNote: {
    color: COLORS.sage,
    opacity: 0.7,
    textAlign: 'center',
    fontSize: 14,
  },
  messages: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 8,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  bubbleVoiceBtn: {
    marginTop: 8,
    alignSelf: 'flex-end',
    backgroundColor: COLORS.green,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bubbleVoiceBtnActive: {
    borderWidth: 1,
    borderColor: '#b8922a',
  },
  newChatButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    backgroundColor: COLORS.card,
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  bubbleUser: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.green + '55',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sage + '44',
    borderBottomRightRadius: 6,
  },
  bubbleAssistant: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    borderBottomLeftRadius: 6,
  },
  bubbleTextUser: {
    color: COLORS.cream,
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleTextAssistant: {
    color: '#DCE9DC',
    fontSize: 14,
    lineHeight: 21,
  },
  emptyWrap: {
    marginTop: 24,
    padding: 18,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.sage,
    opacity: 0.8,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.green + '66',
    backgroundColor: COLORS.bg,
  },
  input: {
    flex: 1,
    minHeight: 46,
    maxHeight: 110,
    backgroundColor: '#1D3327',
    borderWidth: 1,
    borderColor: COLORS.sage + '66',
    borderRadius: 23,
    paddingHorizontal: 18,
    paddingTop: 13,
    paddingBottom: 10,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButton: {
    backgroundColor: COLORS.green,
    borderRadius: 23,
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    backgroundColor: COLORS.green,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    color: COLORS.cream,
    fontSize: 20,
    fontWeight: '700',
  },
  buttonText: {
    color: COLORS.cream,
    fontWeight: '700',
    fontSize: 14,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
});
