import { useState, useEffect } from 'react';
import { View, Pressable, Modal, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { T, Row, Button } from '../ui';
import { C } from '../theme';
import CardFace from './CardFace';

// Simulated "Add to Apple Wallet" sheet. Real in-app provisioning needs a licensed card issuer and Apple's approval.
export default function WalletSheet({ visible, card, name, onDone, onClose }) {
  const [step, setStep] = useState('confirm');
  useEffect(() => { if (visible) setStep('confirm'); }, [visible]);

  const add = async () => {
    setStep('adding');
    await new Promise((r) => setTimeout(r, 1600));
    setStep('done');
    onDone?.();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: '#F2F2F7', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 40, gap: 14 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={8}><Ionicons name="wallet" size={22} color="#000" /><T w="b" size={18} color="#000">Apple Wallet</T></Row>
            {step !== 'adding' && <Pressable onPress={onClose} hitSlop={10}><Ionicons name="close-circle" size={26} color="#8E8E93" /></Pressable>}
          </Row>
          <View style={{ paddingHorizontal: 24 }}>
            <CardFace last4={card?.last4} expiry={card?.expiry} name={name} plan />
          </View>
          {step === 'confirm' && (
            <>
              <T center color="#3A3A3C">ستُضاف بطاقة Pay leeway المنتهية بـ {card?.last4} إلى Apple Wallet، فتدفع بها عبر Apple Pay بلمسة من جوالك أو ساعتك.</T>
              <Button title="متابعة" onPress={add} style={{ backgroundColor: '#000' }} />
              <T size={12} color="#8E8E93" center>محاكاة: الإضافة الحقيقية تتطلب جهة مرخّصة لإصدار البطاقات وموافقة Apple.</T>
            </>
          )}
          {step === 'adding' && (
            <Row gap={10} style={{ justifyContent: 'center', paddingVertical: 14 }}>
              <ActivityIndicator color="#000" />
              <T color="#3A3A3C">جارٍ تفعيل البطاقة في Wallet…</T>
            </Row>
          )}
          {step === 'done' && (
            <>
              <Row gap={8} style={{ justifyContent: 'center' }}>
                <Ionicons name="checkmark-circle" size={26} color={C.ok} />
                <T w="b" size={17} color={C.ok}>البطاقة جاهزة للدفع عبر Apple Pay</T>
              </Row>
              <Button title="تم" onPress={onClose} />
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

// Black "Add to Apple Wallet" button used under the card.
export function WalletButton({ onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ height: 54, borderRadius: 14, backgroundColor: '#000', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: pressed ? 0.85 : 1 })}>
      <Ionicons name="logo-apple" size={22} color="#fff" />
      <T w="s" size={16} color="#fff">إضافة إلى Apple Wallet</T>
    </Pressable>
  );
}
