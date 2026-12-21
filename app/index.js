import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useStore } from '../src/store';
import { C } from '../src/theme';

export default function Index() {
  const { loaded, state, unlocked } = useStore();
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.ground, justifyContent: 'center' }}><ActivityIndicator color={C.blue} /></View>;
  if (!state.user) return <Redirect href="/onboarding" />;
  if (!unlocked) return <Redirect href="/lock" />;
  return <Redirect href="/home" />;
}
