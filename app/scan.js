import { useRef, useState } from 'react';
import { View, Pressable, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { T, Button, Row } from '../src/ui';
import { C } from '../src/theme';
import { parseOrderQR, encodeOrderQR } from '../src/domain/qr';
import { useLang } from '../src/i18n';

// A sample cart so the purchase flow can be tried without a store page at hand.
const DEMO = encodeOrderQR('تقنية بلس', [['سماعات لاسلكية', 650, 1], ['شاحن سريع', 120, 1]]);

export default function Scan() {
  useLang(); // redraw when the language or light/dark mode changes
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [error, setError] = useState('');
  const handled = useRef(false);

  const go = (text) => router.replace({ pathname: '/offer', params: { q: text } });

  const onScan = ({ data }) => {
    if (handled.current) return;
    const r = parseOrderQR(data);
    if (!r.ok) { setError(r.error); return; }
    handled.current = true;
    go(data);
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/home'));
  const granted = permission?.granted && Platform.OS !== 'web';

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      {granted && (
        <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={onScan} />
      )}
      <SafeAreaView style={{ flex: 1, justifyContent: 'space-between', padding: 18 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Pressable onPress={close} hitSlop={12} style={st.round}><Ionicons name="close" size={24} color={C.white} /></Pressable>
          <T w="s" size={18} color={C.white}>امسح رمز الدفع</T>
        </Row>

        {granted ? (
          <View style={st.frame} />
        ) : (
          <View style={{ gap: 12, backgroundColor: C.card, borderRadius: 18, padding: 18 }}>
            <T w="s" size={17}>نحتاج إذنًا لاستخدام الكاميرا</T>
            <T size={14} color={C.mut}>لمسح رمز الدفع الظاهر في صفحة الدفع بالمتجر.</T>
            {Platform.OS !== 'web' && <Button title="السماح بالكاميرا" onPress={requestPermission} />}
          </View>
        )}

        <View style={{ gap: 10 }}>
          {!!error && (
            <View style={{ backgroundColor: C.badSoft, borderRadius: 12, padding: 12 }}>
              <T w="s" color={C.bad} center>{error}</T>
            </View>
          )}
          <T size={14} color="#E6E6E6" center>وجّه الكاميرا إلى رمز QR في صفحة الدفع</T>
          <Button title="جرّب بطلب تجريبي بدون مسح" kind="light" onPress={() => go(DEMO)} />
        </View>
      </SafeAreaView>
    </View>
  );
}

const st = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  frame: { alignSelf: 'center', width: 250, height: 250, borderRadius: 26, borderWidth: 4, borderColor: C.blue2 },
});
