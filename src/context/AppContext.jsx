import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '@chakra-ui/react';
import {
  AlertDialog, AlertDialogBody, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay,
} from '@chakra-ui/react';
import { Button } from '@chakra-ui/react';
import { ADMIN_PIN, SESSION_KEY, STORAGE_KEY } from '../data/constants';
import { buildDemoData, loadInitialDb, readStoredDb } from '../data/demoData';
import { clone, isTyping } from '../utils/helpers';

const AppContext = createContext(null);

function readSession() {
  try {
    const v = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (v && typeof v === 'object') return v;
  } catch (e) { /* keep empty session */ }
  return {};
}

const initialUi = () => ({
  showPins: true,
  agendaDay: 'day1',
  b2Preview: null,
  b2Forms: {},
  pcForm: null,
  noteForms: {},
  projector: null,
});

export function AppProvider({ children }) {
  const chakraToast = useToast();
  const [db, setDb] = useState(loadInitialDb);
  const [session, setSession] = useState(readSession);
  const [ui, setUi] = useState(initialUi);
  const [tick, setTick] = useState(0);
  const [dialog, setDialog] = useState(null);
  const confirmRef = useRef(null);
  const cancelRef = useRef(null);
  const warned = useRef(false);
  const sectionIds = useRef(new Set());
  const dbRef = useRef(db);
  const sessionRef = useRef(session);
  dbRef.current = db;
  sessionRef.current = session;

  const toast = useCallback((msg) => {
    chakraToast({
      position: 'bottom',
      duration: 3200,
      render: () => (
        <div style={{
          background: '#1B2430',
          color: '#fff',
          padding: '12px 18px',
          borderRadius: 12,
          fontWeight: 600,
          textAlign: 'center',
          maxWidth: '90vw',
          margin: '0 auto 12px',
          boxShadow: '0 10px 30px rgba(0,0,0,.25)',
        }}
        >
          {msg}
        </div>
      ),
    });
  }, [chakraToast]);

  const persist = useCallback((key, value) => {
    try {
      const raw = JSON.stringify(value);
      if (localStorage.getItem(key) === raw) return;
      localStorage.setItem(key, raw);
    } catch (e) {
      if (!warned.current) {
        warned.current = true;
        toast('Browser storage is unavailable – changes last only until you close this page.');
      }
    }
  }, [toast]);

  useEffect(() => { persist(STORAGE_KEY, db); }, [db, persist]);
  useEffect(() => { persist(SESSION_KEY, session); }, [session, persist]);

  useEffect(() => {
    if (!session.name || session.isAdmin) return;
    if (!db.config.participants.includes(session.name)) {
      setSession((s) => ({ ...s, name: null, isAdmin: false }));
    }
  }, [db, session.name, session.isAdmin]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== STORAGE_KEY && e.key !== SESSION_KEY) return;
      if (confirmRef.current) return;
      if (!sessionRef.current.name || isTyping()) return;
      const nextDb = readStoredDb();
      if (nextDb) setDb(nextDb);
      setSession(readSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      if (!sessionRef.current.name || isTyping() || confirmRef.current) return;
      const nextDb = readStoredDb();
      if (nextDb) {
        setDb((prev) => (JSON.stringify(prev) === JSON.stringify(nextDb) ? prev : nextDb));
      }
      setTick((t) => t + 1);
    }, 60000);
    return () => clearInterval(id);
  }, []);

  const setCfg = useCallback((fn) => {
    setDb((prev) => {
      const next = clone(prev);
      fn(next.config);
      return next;
    });
  }, []);

  const addItem = useCallback((coll, item) => {
    setDb((prev) => {
      const next = clone(prev);
      next.data[coll].push(item);
      return next;
    });
    return item;
  }, []);

  const updateItem = useCallback((coll, id, patch) => {
    setDb((prev) => {
      const next = clone(prev);
      const it = next.data[coll].find((x) => x.id === id);
      if (it) Object.assign(it, patch);
      return next;
    });
  }, []);

  const updateUser = useCallback((mutator) => {
    setSession((prev) => {
      const next = clone(prev);
      const key = next.name || '_';
      next.users = next.users || {};
      if (!next.users[key]) next.users[key] = {};
      mutator(next.users[key]);
      return next;
    });
  }, []);

  const patchUi = useCallback((updater) => {
    setUi((u) => (typeof updater === 'function' ? updater(u) : { ...u, ...updater }));
  }, []);

  const confirm = useCallback((message, opts) => new Promise((resolve) => {
    confirmRef.current = resolve;
    setDialog({ message, opts: opts || {} });
  }), []);

  const closeDialog = useCallback((value) => {
    const resolve = confirmRef.current;
    confirmRef.current = null;
    setDialog(null);
    if (resolve) resolve(value);
  }, []);

  const signIn = useCallback((name, isAdmin) => {
    setSession((s) => ({ ...s, name, isAdmin: !!isAdmin }));
  }, []);

  const signOut = useCallback(() => {
    setSession((s) => ({ ...s, name: null, isAdmin: false }));
    setUi((u) => ({
      ...initialUi(),
      showPins: u.showPins,
      agendaDay: u.agendaDay,
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setDb(buildDemoData());
    setSession((s) => ({ ...s, users: {}, openSections: [] }));
    setUi((u) => ({ ...u, b2Forms: {}, pcForm: null, noteForms: {}, b2Preview: null, projector: null }));
  }, []);

  const setPin = useCallback((name, pin) => {
    setCfg((c) => {
      c.pins = c.pins || {};
      if (pin) c.pins[name] = pin;
      else delete c.pins[name];
    });
  }, [setCfg]);

  const hasPin = useCallback((name) => !!(dbRef.current.config.pins || {})[name], []);
  const checkPin = useCallback((name, pin) => (dbRef.current.config.pins || {})[name] === pin, []);
  const checkAdminPin = useCallback((pin) => (dbRef.current.config.adminPin || ADMIN_PIN) === pin, []);

  const isSectionOpen = useCallback((id) => (session.openSections || []).includes(id), [session.openSections]);
  const setSectionOpen = useCallback((id, open) => {
    setSession((s) => {
      const set = new Set(s.openSections || []);
      if (open) set.add(id);
      else set.delete(id);
      return { ...s, openSections: Array.from(set) };
    });
  }, []);
  const rememberOpen = useCallback((ids) => {
    setSession((s) => ({ ...s, openSections: Array.from(new Set([...(s.openSections || []), ...ids])) }));
  }, []);
  const registerSection = useCallback((id) => {
    sectionIds.current.add(id);
    return () => sectionIds.current.delete(id);
  }, []);
  const expandSections = useCallback(() => {
    setSession((s) => ({ ...s, openSections: Array.from(sectionIds.current) }));
  }, []);
  const collapseSections = useCallback(() => {
    setSession((s) => ({ ...s, openSections: [] }));
  }, []);

  const me = session.name || '';
  const user = (session.users && session.users[session.name]) || {};

  const value = useMemo(() => ({
    db,
    cfg: db.config,
    data: db.data,
    session,
    user,
    ui,
    tick,
    me,
    isAdmin: !!session.isAdmin,
    toast,
    confirm,
    patchUi,
    setCfg,
    addItem,
    updateItem,
    updateUser,
    resetDemo,
    setPin,
    hasPin,
    checkPin,
    checkAdminPin,
    signIn,
    signOut,
    isSectionOpen,
    setSectionOpen,
    rememberOpen,
    registerSection,
    expandSections,
    collapseSections,
  }), [
    db, session, user, ui, tick, me, toast, confirm, patchUi, setCfg, addItem, updateItem, updateUser,
    resetDemo, setPin, hasPin, checkPin, checkAdminPin, signIn, signOut, isSectionOpen, setSectionOpen,
    rememberOpen, registerSection, expandSections, collapseSections,
  ]);

  return (
    <AppContext.Provider value={value}>
      {children}
      <AlertDialog
        isOpen={!!dialog}
        leastDestructiveRef={cancelRef}
        onClose={() => closeDialog(false)}
        isCentered
      >
        <AlertDialogOverlay bg="rgba(15,23,32,.55)">
          <AlertDialogContent borderTop="6px solid" borderColor={dialog?.opts?.danger ? 'brand.redD' : 'brand.green'} borderRadius="16px" mx={4}>
            <AlertDialogHeader fontSize="xl">{dialog?.opts?.title || 'Please confirm'}</AlertDialogHeader>
            <AlertDialogBody>{dialog?.message}</AlertDialogBody>
            <AlertDialogFooter gap={3}>
              <Button ref={cancelRef} onClick={() => closeDialog(false)}>{dialog?.opts?.cancel || 'Cancel'}</Button>
              <Button variant={dialog?.opts?.danger ? 'dangerSolid' : 'primary'} onClick={() => closeDialog(true)}>
                {dialog?.opts?.ok || 'OK'}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
