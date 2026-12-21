import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createOrder, payNext, payAll, applyHardship } from './domain/orders';
import { ymd, nowStamp } from './domain/dates';

const KEY = 'payleeway:v1';
const EMPTY = { user: null, orders: [], offsetDays: 0 };
const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) { try { setState({ ...EMPTY, ...JSON.parse(raw) }); } catch {} } })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  const value = useMemo(() => {
    // "Today" can be moved forward from the account screen to demo due and late installments.
    const todayYmd = () => { const d = new Date(); d.setDate(d.getDate() + (ref.current.offsetDays || 0)); return ymd(d); };
    const stamp = () => (ref.current.offsetDays ? todayYmd() + nowStamp().slice(10) : nowStamp());
    const update = (id, fn) => setState((s) => ({ ...s, orders: s.orders.map((o) => (o.id === id ? fn(o) : o)) }));

    return {
      state, loaded, unlocked, today: todayYmd(),
      signIn: (user) => { setState((s) => ({ ...s, user })); setUnlocked(true); },
      unlock: () => setUnlocked(true),
      lock: () => setUnlocked(false),
      stamp,
      // stamps: one time per contract step, recorded while the customer watched each step happen.
      buy: ({ merchant, items, total, planId, stamps }) => {
        const o = createOrder({ merchant, items, total, planId, now: todayYmd() });
        o.created = stamp();
        o.contractLog = o.contractLog.map((x, i) => ({ ...x, at: stamps?.[i] || stamp() }));
        setState((s) => ({ ...s, orders: [o, ...s.orders] }));
        return o;
      },
      pay: (id, all) => update(id, (o) => (all ? payAll(o, todayYmd()) : payNext(o, todayYmd()))),
      hardship: (id, months, reason) => update(id, (o) => applyHardship(o, months, todayYmd(), reason)),
      advance: (days) => setState((s) => ({ ...s, offsetDays: days ? (s.offsetDays || 0) + days : 0 })),
      reset: () => { setState(EMPTY); setUnlocked(false); },
    };
  }, [state, loaded, unlocked]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
