import { View, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, Row } from '../ui';
import { C, shadow, tint, soft } from '../theme';
import { CHEV } from '../i18n';

// A grouped settings-style list: each row has a coloured icon, a title, an optional value and a chevron.
export function MenuGroup({ title, children }) {
  return (
    <View style={{ gap: 8 }}>
      {!!title && <T w="s" size={14} color={C.mut} style={{ paddingHorizontal: 4 }}>{title}</T>}
      <View style={[{ backgroundColor: C.card, borderRadius: 22, overflow: 'hidden' }, shadow]}>{children}</View>
    </View>
  );
}

export function MenuItem({ icon, fg = C.blue, bg = C.blueSoft, title, sub, value, valueColor, onPress, last, right }) {
  return (
    <Pressable onPress={onPress} disabled={!onPress} style={({ pressed }) => ({ backgroundColor: pressed ? C.chip : C.card })}>
      <Row gap={12} style={{ paddingHorizontal: 16, paddingVertical: 15 }}>
        <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: tint(bg, fg), alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={18} color={soft(fg)} />
        </View>
        <View style={{ flex: 1 }}>
          <T w="s" size={15}>{title}</T>
          {!!sub && <T size={12} color={C.mut}>{sub}</T>}
        </View>
        {!!value && <T w="s" size={14} color={valueColor || C.mut}>{value}</T>}
        {right}
        {onPress && !right && <Ionicons name={CHEV()} size={18} color="#A9B0C2" />}
      </Row>
      {!last && <View style={{ height: 1, backgroundColor: C.line, marginRight: 62 }} />}
    </Pressable>
  );
}
