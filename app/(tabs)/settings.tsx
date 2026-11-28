import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { IconSymbol } from '@/components/ui/icon-symbol';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Palette as COLORS } from '@/constants/palette';
import { getProvider, listModels, PROVIDERS, type ProviderId } from '@/lib/ai/providers';
import { loadConfig, saveConfig, DEFAULT_CONFIG } from '@/lib/ai/storage';

export default function SettingsScreen() {
  const [provider, setProvider] = useState<ProviderId>('proxy');
  const [apiKey, setApiKey] = useState(DEFAULT_CONFIG.apiKey ?? '');
  const [loading, setLoading] = useState(false);
  const [models, setModels] = useState<string[]>([]);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    loadConfig().then((config) => {
      if (config.provider) setProvider(config.provider);
      if (config.apiKey) setApiKey(config.apiKey);
      if (config.model) setSelectedModel(config.model);
    });
  }, []);

  async function handleLoadModels() {
    setLoading(true);
    setStatus(null);
    try {
      const list = await listModels(provider, apiKey.trim());
      setModels(list);
      if (!list.length) throw new Error('No models returned for this key.');
      const saved = await loadConfig();
      const preferred =
        saved.provider === provider && saved.model && list.includes(saved.model)
          ? saved.model
          : list.includes(getProvider(provider).defaultModel)
            ? getProvider(provider).defaultModel
            : list[0];
      setSelectedModel(preferred);
      await saveConfig(provider, apiKey.trim(), preferred);
      setStatus(`Connected — ${list.length} models available`);
    } catch (error) {
      setModels([]);
      setStatus(`Failed: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectModel(model: string) {
    setSelectedModel(model);
    await saveConfig(provider, apiKey.trim(), model);
    setStatus(`Saved: ${model}`);
  }

  function handleClear() {
    Alert.alert('Clear configuration?', 'This removes the stored provider and API key.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setApiKey('');
          setModels([]);
          setSelectedModel(null);
          setStatus(null);
        },
      },
    ]);
  }

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(640).springify().damping(18)} style={{ alignItems: 'center' }}>
          <ThemedText style={styles.overline}>CONFIGURACIÓN ANCESTRAL</ThemedText>
          <ThemedText type="title" style={styles.title}>
            Ajustes <ThemedText style={styles.titleAccent}>IA</ThemedText>
          </ThemedText>
          <ThemedText style={styles.subtitle}>Proveedor · API Key · Modelo</ThemedText>
        </Animated.View>
        <Animated.View entering={FadeInUp.delay(110).duration(600).springify().damping(18)}>

        <ThemedText type="defaultSemiBold" style={styles.sectionLabel}>
          Proveedor de chat
        </ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.pickerRow}>
            {PROVIDERS.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => {
                  setProvider(p.id);
                  setModels([]);
                  setSelectedModel(null);
                  setStatus(null);
                }}
                style={[styles.chip, provider === p.id && styles.chipActive]}>
                <ThemedText style={[styles.chipText, provider === p.id && styles.chipTextActive]}>{p.name}</ThemedText>
              </Pressable>
            ))}
          </View>
        </ScrollView>

        <ThemedText type="defaultSemiBold" style={styles.sectionLabel}>
          {provider === 'proxy' ? 'URL del asistente' : 'API key'}
        </ThemedText>
        <View style={styles.inputRow}>
          <TextInput
            value={apiKey}
            onChangeText={setApiKey}
            placeholder={provider === 'proxy' ? 'https://tu-worker.workers.dev/v1' : 'sk-...'}
            placeholderTextColor={COLORS.sage + '77'}
            secureTextEntry={provider === 'proxy' ? false : !showKey}
            autoCapitalize="none"
            autoCorrect={false}
            style={[styles.input, styles.inputFlexible]}
          />
          {provider !== 'proxy' && (
          <Pressable
            onPress={() => setShowKey((v) => !v)}
            hitSlop={8}
            style={styles.eyeButton}>
            <IconSymbol
              size={22}
              name={showKey ? 'eye.slash.fill' : 'eye.fill'}
              color={COLORS.sage}
            />
          </Pressable>
          )}
        </View>

        <Pressable
          onPress={handleLoadModels}
          disabled={loading || !apiKey.trim()}
          style={[styles.button, (!apiKey.trim() || loading) && styles.buttonDisabled]}>
          {loading ? (
            <ActivityIndicator color={COLORS.cream} size="small" />
          ) : (
            <ThemedText style={styles.buttonText}>Probar conexión y cargar modelos</ThemedText>
          )}
        </Pressable>

        {status && (
          <View style={styles.statusCard}>
            <ThemedText style={styles.statusText}>{status}</ThemedText>
          </View>
        )}

        {models.length > 0 && (
          <>
            <ThemedText type="defaultSemiBold" style={styles.sectionLabel}>
              Modelo
            </ThemedText>
            <View style={styles.modelsWrap}>
              {models.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => handleSelectModel(m)}
                  style={[styles.chip, selectedModel === m && styles.chipActive]}>
                  <ThemedText
                    type="defaultSemiBold"
                    style={selectedModel === m ? styles.chipTextActive : styles.chipText}>
                    {m}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </>
        )}

        {selectedModel && (
          <View style={styles.selectedCard}>
            <ThemedText style={styles.selectedLabel}>Usando:</ThemedText>
            <ThemedText type="defaultSemiBold" style={styles.selectedValue}>
              {selectedModel}
            </ThemedText>
          </View>
        )}

        <Pressable onPress={handleClear} style={styles.clearButton}>
          <ThemedText style={styles.clearText}>Limpiar configuración guardada</ThemedText>
        </Pressable>

        <View style={styles.noteCard}>
          <ThemedText style={styles.note}>
            La API key se guarda cifrada solo en este dispositivo. No distribuyas builds con tu clave.
          </ThemedText>
        </View>
        </Animated.View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 14,
  },
  overline: {
    marginTop: 36,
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
  titleAccent: {
    color: COLORS.sage,
    fontStyle: 'italic',
  },
  subtitle: {
    textAlign: 'center',
    color: COLORS.sage,
    opacity: 0.7,
    fontSize: 13,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  sectionLabel: {
    color: COLORS.cream,
    fontSize: 14,
    marginTop: 6,
  },
  pickerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 2,
  },
  modelsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    backgroundColor: COLORS.card,
  },
  chipActive: {
    backgroundColor: COLORS.green,
    borderColor: COLORS.green,
  },
  chipText: {
    color: COLORS.sage,
    fontSize: 13,
  },
  chipTextActive: {
    color: COLORS.cream,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    borderRadius: 18,
    paddingRight: 6,
  },
  input: {
    flex: 1,
    borderWidth: 0,
    paddingHorizontal: 16,
    paddingVertical: 13,
    color: COLORS.cream,
    fontSize: 14,
  },
  inputFlexible: {
    flex: 1,
  },
  eyeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.green + '33',
  },
  button: {
    backgroundColor: COLORS.green,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonText: {
    color: COLORS.cream,
    fontWeight: '700',
    fontSize: 14,
  },
  statusCard: {
    backgroundColor: COLORS.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.green,
    borderRadius: 14,
    padding: 12,
  },
  status: {
    opacity: 0.8,
  },
  statusText: {
    color: COLORS.sage,
    fontSize: 13,
    lineHeight: 18,
  },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.green + '22',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sage + '55',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectedLabel: {
    color: COLORS.sage,
    fontSize: 13,
  },
  selectedValue: {
    color: COLORS.cream,
    fontSize: 13,
    flex: 1,
  },
  clearButton: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
  },
  clearText: {
    color: COLORS.sage,
    fontSize: 13,
    textDecorationLine: 'underline',
    opacity: 0.9,
  },
  noteCard: {
    backgroundColor: COLORS.green + '22',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.sage + '30',
    borderRadius: 14,
    padding: 14,
    marginTop: 4,
  },
  note: {
    fontSize: 12,
    color: COLORS.sage,
    opacity: 0.8,
    lineHeight: 16,
    textAlign: 'center',
  },
});
