import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, T, Button, Logo } from '../src/ui';
import { C } from '../src/theme';
import { useStore } from '../src/store';
import { confirmWithDevice } from '../src/auth';

export default function Lock() {
  const router = useRouter();
  const { state, unlock } = useStore();
  const [failed, setFailed] = useState(false);

  const tryUnlock = async () => {
    setFailed(false);
    const ok = await confirmWithDevice('افتح Pay leeway');
    if (ok) { unlock(); router.replace('/home'); } else setFailed(true);
  };

  useEffect(() => { tryUnlock(); }, []);

  return (
    <Screen blue scroll={false} style={{ justifyContent: 'center', gap: 22 }}>
      <Logo size={60} light />
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Ionicons name="lock-closed" size={30} color={C.white} />
        <T w="s" size={20} color={C.white} center>أهلًا {state.user?.name || ''}</T>
        <T color={C.onBlue} center>استخدم قفل جوالك لفتح التطبيق</T>
      </View>
      {failed && <T color={C.white} center>لم يتم التحقق، حاول مرة أخرى</T>}
      <Button title="فتح التطبيق" kind="light" onPress={tryUnlock} />
    </Screen>
  );
}
