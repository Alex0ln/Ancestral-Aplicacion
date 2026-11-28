import { View, StyleSheet, Text, Pressable } from 'react-native';
import { WebView } from 'react-native-webview';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BOTIQUIN_HTML } from '@/lib/juegos/botiquinHtml';

export default function BotiquinScreen() {
  const router = useRouter();
  const html = BOTIQUIN_HTML;

  return (
    <View style={styles.root}>
      <SafeAreaView edges={['top']} style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Volver al mapa</Text>
        </Pressable>
      </SafeAreaView>
      <WebView
        source={{ html }}
        originWhitelist={['*']}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        bounces={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        style={styles.webview}
        // puente opcional: el HTML puede hacer window.ReactNativeWebView.postMessage
        onMessage={(e) => {
          try {
            const data = JSON.parse(e.nativeEvent.data);
            // ejemplo: {type:'score', score:30}
            console.log('Botiquin msg', data);
          } catch {}
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#CDF3E4' },
  header: { backgroundColor: '#CDF3E4', paddingHorizontal: 12, paddingBottom: 6, flexDirection: 'row', alignItems: 'center' },
  backBtn: { backgroundColor: '#fff', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(14,31,16,0.07)' },
  backText: { fontWeight: '800', color: '#0e1f10', fontSize: 12 },
  webview: { flex: 1, backgroundColor: '#CDF3E4' },
  loadingRoot: { flex: 1, backgroundColor: '#E6F5ED', alignItems: 'center', justifyContent: 'center', gap: 12 },
  loadingText: { color: '#5a9e62', fontWeight: '700' },
});
