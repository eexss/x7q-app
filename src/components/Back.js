import { Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { T, Row } from '../ui';
import { C } from '../theme';

export default function Back({ fallback = '/home' }) {
  const router = useRouter();
  return (
    <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))} hitSlop={12} style={{ alignSelf: 'flex-end' }}>
      <Row gap={4}><Ionicons name="chevron-forward" size={22} color={C.blue} /><T w="s" color={C.blue}>رجوع</T></Row>
    </Pressable>
  );
}

