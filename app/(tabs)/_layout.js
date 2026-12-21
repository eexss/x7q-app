import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { C, F } from '../../src/theme';

const icon = (name) => ({ color, focused }) => <Ionicons name={focused ? name : `${name}-outline`} size={24} color={color} />;

export default function TabsLayout() {
  const router = useRouter();
  const { state, unlocked, lock } = useStore();

  // Lock the app whenever it goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'background') lock(); });
    return () => sub.remove();
  }, [lock]);

  if (!state.user) return <Redirect href="/onboarding" />;
  if (!unlocked) return <Redirect href="/lock" />;

  // Declared right-to-left reversed, so "الرئيسية" sits on the right like an Arabic app.
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.blue,
        tabBarInactiveTintColor: C.mut,
        tabBarStyle: { backgroundColor: C.white, borderTopWidth: 0, height: 86, paddingTop: 6, shadowColor: '#3B3320', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: -2 }, elevation: 8 },
        tabBarLabelStyle: { fontFamily: F.m, fontSize: 11 },
        sceneStyle: { backgroundColor: C.ground },
      }}
    >
      <Tabs.Screen name="account" options={{ title: 'حسابي', tabBarIcon: icon('person-circle') }} />
      <Tabs.Screen name="orders" options={{ title: 'أقساطي', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen
        name="scanbtn"
        options={{
          title: 'امسح',
          tabBarIcon: () => (
            <View style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center', marginTop: -18, borderWidth: 4, borderColor: C.white }}>
              <Ionicons name="qr-code" size={24} color={C.white} />
            </View>
          ),
        }}
        listeners={{ tabPress: (e) => { e.preventDefault(); router.push('/scan'); } }}
      />
 <Tabs.Screen name="shop" options={{ title: 'تسوّق', tabBarIcon: icon('storefront') }} />
      <Tabs.Screen name="home" options={{ title: 'الرئيسية', tabBarIcon: icon('home') }} />
    </Tabs>
  );
}
