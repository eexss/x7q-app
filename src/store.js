import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyTheme } from './theme';
import { setLang, LangContext } from './i18n';
import { createOrder, payNext, payAll, applyHardship, autoPayDue, riskStatus, effectiveLimits } from './domain/orders';
import { ymd, nowStamp } from './domain/dates';
import { alignToPayDay, roundUp, jamiyaSchedule, trustLevel } from './domain/features';

const KEY = 'payleeway:v1';
// Payment methods hold only a type and the last four digits shown on screen; no card numbers are ever kept.
const DEFAULT_METHODS = [{ id: 'm1', type: 'mada', last4: '4417', label: 'بطاقة مدى' }];
// The virtual card shows only made-up last digits; nothing here is a real card.
const NEW_CARD = { issued: false, last4: '', expiry: '', frozen: false, online: true, contactless: true, inWallet: false };
const NEW_CHARITY = { on: false, step: 1, cause: 'water', total: 0, count: 0 };
const EMPTY = { user: null, orders: [], offsetDays: 0, methods: DEFAULT_METHODS, defaultMethod: 'm1', autopay: true, notify: true, card: NEW_CARD, charity: NEW_CHARITY, groups: {}, jamiyas: [], lang: 'ar', theme: 'system' };
const Ctx = createContext(null);

const todayFor = (offset) => { const d = new Date(); d.setDate(d.getDate() + (offset || 0)); return ymd(d); };

// Adds the charity round-up for every installment that just went from unpaid to paid.
const withCharity = (s, before, after) => {
  const c = s.charity || NEW_CHARITY;
  if (!c.on) return s;
  let add = 0, n = 0;
  after.forEach((o, k) => o.installments.forEach((i, j) => {
    const was = before[k]?.installments[j];
    if (i.paid && was && !was.paid) { add += Math.round(roundUp(i.amount, c.step) * 100); n++; }
  }));
  return add ? { ...s, charity: { ...c, total: Math.round(c.total * 100 + add) / 100, count: c.count + n } } : s;
};

// With auto-pay on, every installment whose date has come is settled from the default method.
const withAutoPay = (s) => {
  if (!s.autopay) return s;
  const orders = s.orders.map((o) => autoPayDue(o, todayFor(s.offsetDays)));
  return withCharity({ ...s, orders }, s.orders, orders);
};

export function StoreProvider({ children }) {
  const [state, setState] = useState(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  // Language and colors are applied during render so every screen draws with them at once.
  const system = useColorScheme();
  const themeName = state.theme === 'system' ? (system === 'dark' ? 'dark' : 'light') : state.theme;
  applyTheme(themeName);
  setLang(state.lang);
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
    const updatePaying = (id, fn) => setState((s) => {
      const orders = s.orders.map((o) => (o.id === id ? fn(o) : o));
      return withCharity({ ...s, orders }, s.orders, orders);
    });

    const today = todayYmd();
    return {
      // `now` is the current moment, moved by the test tools' simulated days like `today`.
      now: Date.now() + (state.offsetDays || 0) * 864e5,
      state, loaded, unlocked, today, stamp,
      risk: riskStatus(state.orders, today),
      limits: effectiveLimits(state.orders, today, state.trustBonus || 0),
      trust: trustLevel(state.orders, state.trustBonus || 0),
      addTrustBonus: (n) => setState((s) => ({ ...s, trustBonus: n ? (s.trustBonus || 0) + n : 0 })),
      signIn: (user) => { setState((s) => ({ ...s, user })); setUnlocked(true); },
      updateUser: (patch) => setState((s) => ({ ...s, user: { ...s.user, ...patch } })),
      unlock: () => setUnlocked(true),
      lock: () => setUnlocked(false),
      // stamps: one time per contract step, recorded while the customer watched each step happen.
      buy: ({ merchant, items, total, planId, stamps, source }) => {
        const o = createOrder({ merchant, items, total, planId, now: todayYmd(), payDay: ref.current.user?.payDay });
        if (source) o.source = source;
        o.created = stamp();
        o.contractLog = o.contractLog.map((x, i) => ({ ...x, at: stamps?.[i] || stamp() }));
        setState((s) => ({ ...s, orders: [o, ...s.orders] }));
        return o;
      },
      pay: (id, all) => updatePaying(id, (o) => (all ? payAll(o, todayYmd()) : payNext(o, todayYmd()))),
      hardship: (id, reason) => update(id, (o) => applyHardship(o, todayYmd(), reason)),
      advance: (days) => setState((s) => withAutoPay({ ...s, offsetDays: days ? (s.offsetDays || 0) + days : 0 })),
      setAutopay: (on) => setState((s) => withAutoPay({ ...s, autopay: on })),
      setNotify: (on) => setState((s) => ({ ...s, notify: on })),
      themeName,
      setLanguage: (lang) => { setLang(lang); setState((s) => ({ ...s, lang })); },
      setTheme: (theme) => setState((s) => ({ ...s, theme })),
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
      // Salary day: saved on the profile; optionally moves unpaid installments of current purchases to it.
      setPayDay: (day, alignExisting) => setState((s) => ({
        ...s,
        user: { ...s.user, payDay: day || null },
        orders: alignExisting && day ? s.orders.map((o) => alignToPayDay(o, day)) : s.orders,
      })),
      setCharity: (patch) => setState((s) => ({ ...s, charity: { ...(s.charity || NEW_CHARITY), ...patch } })),
      joinGroup: (dealId) => setState((s) => ({ ...s, groups: { ...s.groups, [dealId]: { members: 1, joinedAt: Date.now(), bought: false } } })),
      // Demo helper: another person joins the group.
      addGroupMember: (dealId, target) => setState((s) => {
        const g = s.groups[dealId]; if (!g) return s;
        return { ...s, groups: { ...s.groups, [dealId]: { ...g, members: Math.min(target, g.members + 1) } } };
      }),
      leaveGroup: (dealId) => setState((s) => { const groups = { ...s.groups }; delete groups[dealId]; return { ...s, groups }; }),
      markGroupBought: (dealId) => setState((s) => ({ ...s, groups: { ...s.groups, [dealId]: { ...s.groups[dealId], bought: true } } })),
      createJamiya: (j) => {
        const id = 'J' + Date.now().toString(36).toUpperCase().slice(-5);
        setState((s) => ({ ...s, jamiyas: [{ ...j, id, paid: [], created: todayYmd() }, ...(s.jamiyas || [])] }));
        return id;
      },
      payJamiya: (id, month) => setState((s) => ({ ...s, jamiyas: s.jamiyas.map((j) => (j.id === id && !j.paid.includes(month) ? { ...j, paid: [...j.paid, month] } : j)) })),
      jamiyaSchedule,
      setCard: (patch) => setState((s) => ({ ...s, card: { ...(s.card || NEW_CARD), ...patch } })),
      // Clears purchases and every test setting but keeps the signed-in user, language and theme.
      resetData: () => setState((s) => ({ ...EMPTY, user: s.user, lang: s.lang, theme: s.theme })),
      reset: () => { setState((s) => ({ ...EMPTY, lang: s.lang, theme: s.theme })); setUnlocked(false); },
    };
  }, [state, loaded, unlocked, themeName]);

  return (
    <LangContext.Provider value={`${state.lang}-${themeName}`}>
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </LangContext.Provider>
  );
}

export const useStore = () => useContext(Ctx);
