import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, T, Row, Button, Card } from '../../src/ui';
import { C } from '../../src/theme';
import { useStore } from '../../src/store';
import { isDone } from '../../src/domain/orders';
import OrderCard from '../../src/components/OrderCard';

export default function Orders() {
  const router = useRouter();
  const { state, today } = useStore();
  const [tab, setTab] = useState('active');
  const list = state.orders.filter((o) => (tab === 'active' ? !isDone(o) : isDone(o)));

  return (
    <Screen>
      <T w="b" size={26}>أقساطي</T>
      <Row gap={8}>
        {[['active', 'الحالية'], ['done', 'المكتملة']].map(([k, label]) => (
          <Button key={k} title={label} kind={tab === k ? 'primary' : 'secondary'} onPress={() => setTab(k)} style={{ flex: 1, minHeight: 44 }} />
        ))}
      </Row>
      {list.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: 30 }}>
          <T color={C.mut} center>{tab === 'active' ? 'لا توجد مشتريات حالية' : 'لا توجد مشتريات مكتملة بعد'}</T>
          {tab === 'active' && <Button title="امسح رمز الدفع" onPress={() => router.push('/scan')} style={{ marginTop: 10, alignSelf: 'stretch' }} />}
        </Card>
      ) : (
        <View style={{ gap: 12 }}>{list.map((o) => <OrderCard key={o.id} order={o} today={today} />)}</View>
      )}
    </Screen>
  );
}
