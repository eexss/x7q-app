import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createOrder, payNext, payAll, applyHardship, autoPayDue, riskStatus, effectiveLimits } from './domain/orders';
import { ymd, nowStamp } from './domain/dates';

const KEY = 'payleeway:v1';
// Payment methods hold only a type and the last four digits shown on screen; no card numbers are ever kept.
const DEFAULT_METHODS = [{ id: 'm1', type: 'mada', last4: '4417', label: 'بطاقة مدى' }];
// The virtual card shows only made-up last digits; nothing here is a real card.
const NEW_CARD = { issued: false, last4: '', expiry: '', frozen: false, online: true, contactless: true, inWallet: false };
const EMPTY = { user: null, orders: [], offsetDays: 0, methods: DEFAULT_METHODS, defaultMethod: 'm1', autopay: true, notify: true, card: NEW_CARD };
const Ctx = createContext(null);

const todayFor = (offset) => { const d = new Date(); d.setDate(d.getDate() + (offset || 0)); return ymd(d); };

// With auto-pay on, every installment whose date has come is settled from the default method.
const withAutoPay = (s) => (s.autopay ? { ...s, orders: s.orders.map((o) => autoPayDue(o, todayFor(s.offsetDays))) } : s);

export function StoreProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) { try { setState(withAutoPay({ ...EMPTY, ...JSON.parse(raw) })); } catch {} } })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const value = useMemo(() => {
    const todayYmd = () => todayFor(ref.current.offsetDays);
    const stamp = () => (ref.current.offsetDays ? todayYmd() + nowStamp().slice(10) : nowStamp());
    const update = (id, fn) => setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) }));

    const today = todayYmd();
    return {
      state, loaded, unlocked, today, stamp,
      risk: riskStatus(state.orders, today),
      limits: effectiveLimits(state.orders, today),
      signIn: (user) => { setState((s) => ({ ...s, user })); setUnlocked(true); },
      updateUser: (patch) => setState((s) => ({ ...s, user: { ...s.user, ...patch } })),
      unlock: () => setUnlocked(true),
      lock: () => setUnlocked(false),
      // stamps: one time per contract step, recorded while the customer watched each step happen.
      buy: ({ merchant, items, total, planId, stamps, source }) => {
        const o = createOrder({ merchant, items, total, planId, now: todayYmd() });
        if (source) o.source = source;
        o.created = stamp();
        o.contractLog = o.contractLog.map((x, i) => ({ ...x, at: stamps?.[i] || stamp() }));
        setState((s) => ({ ...s, orders: [o, ...s.orders] }));
        return o;
      },
      pay: (id, all) => update(id, (o) => (all ? payAll(o, todayYmd()) : payNext(o, todayYmd()))),
      hardship: (id, reason) => update(id, (o) => applyHardship(o, todayYmd(), reason)),
      advance: (days) => setState((s) => withAutoPay({ ...s, offsetDays: days ? (s.offsetDays || 0) + days : 0 })),
      setAutopay: (on) => setState((s) => withAutoPay({ ...s, autopay: on })),
      setNotify: (on) => setState((s) => ({ ...s, notify: on })),
      addMethod: (m) => setState((s) => {
        const id = 'm' + Date.now().toString(36);
        return { ...s, methods: [...s.methods, { ...m, id }], defaultMethod: s.methods.length ? s.defaultMethod : id };
      }),
      removeMethod: (id) => setState((s) => {
        const methods = s.methods.filter((m) => m.id !== id);
        return { ...s, methods, defaultMethod: s.defaultMethod === id ? methods[0]?.id || null : s.defaultMethod };
      }),
      setDefaultMethod: (id) => setState((s) => ({ ...s, defaultMethod: id })),
      // Subscribing issues the card. sub = { plan: 'monthly' | 'yearly', price, methodId }.
      issueCard: (sub) => setState((s) => {
        const d = new Date(); const yy = String((d.getFullYear() + 3) % 100).padStart(2, '0'); const mm = String(d.getMonth() + 1).padStart(2, '0');
        const since = todayFor(s.offsetDays);
        const r = new Date(); r.setDate(r.getDate() + (s.offsetDays || 0)); r.setMonth(r.getMonth() + (sub.plan === 'yearly' ? 12 : 1));
        return { ...s, card: { ...NEW_CARD, issued: true, last4: String(1000 + Math.floor(Math.random() * 9000)), expiry: `${mm}/${yy}`, subscription: { ...sub, since, renews: ymd(r) } } };
      }),
      cancelCard: () => setState((s) => ({ ...s, card: NEW_CARD })),
      setCard: (patch) => setState((s) => ({ ...s, card: { ...(s.card || NEW_CARD), ...patch } })),
      reset: () => { setState(EMPTY); setUnlocked(false); },
    };
  }, [state, loaded, unlocked]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
