import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOTIQUIN_HTML } from '@/lib/juegos/botiquinHtml';

export default function JuegosScreen() {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <WebView
        source={{ html: BOTIQUIN_HTML }}
        originWhitelist={['*']}
        allowFileAccess
        allowUniversalAccessFromFileURLs
        javaScriptEnabled
        domStorageEnabled
        mixedContentMode="always"
        bounces={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        style={[styles.webview, { marginTop: insets.top }]}
        injectedJavaScript={`document.documentElement.style.setProperty('--safe-top','${insets.top}px');document.documentElement.style.setProperty('--safe-bottom','${insets.bottom}px'); true;`}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#CDF3E4' },
  webview: { flex: 1, backgroundColor: '#CDF3E4', width: '100%', height: '100%' },
});
