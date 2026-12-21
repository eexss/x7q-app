import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '../../src/store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, isDark } from '../../src/theme';
import { T } from '../../src/ui';
import { isEn, tr } from '../../src/i18n';

// Icons only: the chosen tab gets a soft pill behind its icon so you can tell where you are.
const icon = (name) => ({ color, focused }) => (
  <View style={{ width: 52, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' }}>
    <Ionicons name={focused ? name : `${name}-outline`} size={22} color={color} />
  </View>
);

export default function TabsLayout() {
  const router = useRouter();
  const { state, unlocked, lock } = useStore();
  const insets = useSafeAreaInsets();

  // Lock the app whenever it goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'background') lock(); });
    return () => sub.remove();
  }, [lock]);

  if (!state.user) return <Redirect href="/onboarding" />;
  if (!unlocked) return <Redirect href="/lock" />;

  // Arabic reads right to left, so the order flips with the language: Home always sits first.
  const tabs = [
    <Tabs.Screen key="home" name="home" options={{ title: 'الرئيسية', tabBarAccessibilityLabel: tr('الرئيسية'), tabBarIcon: icon('home') }} />,
    <Tabs.Screen key="shop" name="shop" options={{ title: 'تسوّق', tabBarAccessibilityLabel: tr('تسوّق'), tabBarIcon: icon('storefront') }} />,
    <Tabs.Screen
      key="scanbtn"
      name="scanbtn"
      options={{
        title: 'امسح',
        tabBarAccessibilityLabel: tr('امسح'),
        tabBarIcon: () => (
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.fill, alignItems: 'center', justifyContent: 'center', marginTop: -18, borderWidth: 4, borderColor: C.tabBar }}>
            <Ionicons name="qr-code" size={20} color={C.white} />
          </View>
        ),
      }}
      listeners={{ tabPress: (e) => { e.preventDefault(); router.push('/scan'); } }}
    />,
    <Tabs.Screen key="orders" name="orders" options={{ title: 'أقساطي', tabBarAccessibilityLabel: tr('أقساطي'), tabBarIcon: icon('calendar') }} />,
    <Tabs.Screen key="account" name="account" options={{ title: 'حسابي', tabBarAccessibilityLabel: tr('حسابي'), tabBarIcon: icon('person-circle') }} />,
  ];

  // A floating bar with rounded ends, lifted off the bottom edge.
  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark() ? C.fill : C.icon, // at night: the same blue as the scan button
        tabBarInactiveTintColor: C.mut,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: 'absolute', left: 44, right: 44, bottom: Math.max(insets.bottom, 12) + 4,
          height: 58, paddingTop: 0, paddingBottom: 0, borderRadius: 29, borderTopWidth: 0, backgroundColor: C.tabBar,
          shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 12,
        },
        tabBarItemStyle: { borderRadius: 30, justifyContent: 'center', alignItems: 'center', height: 58, paddingTop: 0, paddingBottom: 0 },
        tabBarIconStyle: { flex: 1, height: 58, marginTop: 0, justifyContent: 'center', alignItems: 'center' }, // icons sit in the middle of the bar
        sceneStyle: { backgroundColor: C.ground },
      }}
    >
      {isEn() ? tabs : [...tabs].reverse()}
    </Tabs>
  );
}
