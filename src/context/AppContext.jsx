import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useToast } from '@chakra-ui/react';
import {
  AlertDialog, AlertDialogBody, AlertDialogContent, AlertDialogFooter, AlertDialogHeader, AlertDialogOverlay,
} from '@chakra-ui/react';
import { Button } from '@chakra-ui/react';
import { SESSION_KEY } from '../data/constants';
import { listenWorkshop, writeConfig, writeProfile, writeSubmission } from '../data/store';
import { db as firestore } from '../firebase';
import { clone } from '../utils/helpers';

const AppContext = createContext(null);

function readSession() {
  try {
    const v = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    if (v && typeof v === 'object') return v;
  } catch (e) { /* keep empty session */ }
  return {};
}

function emptyProfile() {
  return { dismissAgenda: null, dismissGroups: null, b1: null, b1Thanks: false };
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
  const [db, setDb] = useState(null);
  const [dbError, setDbError] = useState('');
  const [profiles, setProfiles] = useState({});
  const [session, setSession] = useState(readSession);
  const [ui, setUi] = useState(initialUi);
  const [dialog, setDialog] = useState(null);
  const confirmRef = useRef(null);
  const cancelRef = useRef(null);
  const sectionIds = useRef(new Set());
  const dbRef = useRef(null);
  const serverRef = useRef(null);
  const profileRef = useRef({});
  const idsRef = useRef(new Map());
  const sessionRef = useRef(session);
  const holdRef = useRef(0);
  const pendingSnap = useRef(null);
  const pendingIds = useRef(new Set());
  const configTimer = useRef(null);
  const configHeld = useRef(false);
  const profileTimers = useRef({});
  const profileHeld = useRef(new Set());
  const queueRef = useRef(Promise.resolve());
  if (holdRef.current === 0) dbRef.current = db;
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

  const toastRef = useRef(toast);
  toastRef.current = toast;

  const applyPack = useCallback((pack) => {
    serverRef.current = pack;
    idsRef.current = new Map(pack.idsByName);
    const data = { b1: [], b2: [], postcards: [], notes: [] };
    ['b1', 'b2', 'postcards', 'notes'].forEach((key) => {
      const server = pack.data[key] || [];
      const local = (dbRef.current && dbRef.current.data[key]) || [];
      const extras = local.filter((item) => pendingIds.current.has(item.id) && !server.some((row) => row.id === item.id));
      data[key] = server.concat(extras);
    });
    const next = { config: pack.config, data };
    dbRef.current = next;
    profileRef.current = pack.profiles;
    setDb(next);
    setProfiles(pack.profiles);
  }, []);

  const releaseHold = useCallback(() => {
    holdRef.current = Math.max(0, holdRef.current - 1);
    if (holdRef.current === 0 && pendingSnap.current) {
      const snap = pendingSnap.current;
      pendingSnap.current = null;
      applyPack(snap);
    }
  }, [applyPack]);

  const enqueue = useCallback((task) => {
    const run = queueRef.current.then(task, task);
    queueRef.current = run.then(() => {}, () => {});
    return run;
  }, []);

  const failSave = useCallback((err) => {
    console.error(err);
    toastRef.current('That change could not be saved. Check the connection and try again.');
    if (serverRef.current) applyPack(serverRef.current);
  }, [applyPack]);

  const saveConfigNow = useCallback(async () => {
    const target = dbRef.current;
    const base = serverRef.current;
    if (!target || !base) return;
    if (JSON.stringify(base.config) === JSON.stringify(target.config)) return;
    const map = new Map(idsRef.current);
    await writeConfig(firestore, base.config, target.config, map);
    idsRef.current = map;
    if (serverRef.current) {
      serverRef.current = { ...serverRef.current, config: clone(target.config), idsByName: map };
    }
  }, []);

  const releaseConfigHold = useCallback(() => {
    if (configTimer.current || !configHeld.current) return;
    configHeld.current = false;
    releaseHold();
  }, [releaseHold]);

  const flushConfig = useCallback(() => enqueue(async () => {
    try {
      await saveConfigNow();
    } catch (err) {
      failSave(err);
    } finally {
      releaseConfigHold();
    }
  }), [enqueue, failSave, releaseConfigHold, saveConfigNow]);

  const saveProfileNow = useCallback(async (name) => {
    const profile = profileRef.current[name];
    if (!profile) return;
    await writeProfile(firestore, name, profile, idsRef.current);
  }, []);

  const releaseProfileHold = useCallback((name) => {
    if (profileTimers.current[name] || !profileHeld.current.has(name)) return;
    profileHeld.current.delete(name);
    releaseHold();
  }, [releaseHold]);

  const flushProfile = useCallback((name) => enqueue(async () => {
    try {
      await saveProfileNow(name);
    } catch (err) {
      failSave(err);
    } finally {
      releaseProfileHold(name);
    }
  }), [enqueue, failSave, releaseProfileHold, saveProfileNow]);

  useEffect(() => {
    const unsub = listenWorkshop(firestore, (pack) => {
      if (!pack) {
        setDbError('The workshop has not been set up in Firestore yet.');
        return;
      }
      setDbError('');
      if (holdRef.current > 0) {
        pendingSnap.current = pack;
        return;
      }
      applyPack(pack);
    }, (err) => {
      console.error(err);
      setDbError(err?.message || 'Could not listen to Firestore.');
    });
    return unsub;
  }, [applyPack]);

  const persistSession = useCallback((value) => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(value));
    } catch (e) { /* session stays in memory */ }
  }, []);

  useEffect(() => { persistSession(session); }, [session, persistSession]);

  useEffect(() => {
    if (!db || !session.name || session.isAdmin) return;
    if (!db.config.participants.includes(session.name)) {
      setSession((s) => ({ ...s, name: null, isAdmin: false }));
    }
  }, [db, session.name, session.isAdmin]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key !== SESSION_KEY || confirmRef.current) return;
      setSession(readSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => () => {
    if (configTimer.current) flushConfig();
    Object.keys(profileTimers.current).forEach((name) => flushProfile(name));
  }, [flushConfig, flushProfile]);

  const setCfg = useCallback((fn) => {
    if (!dbRef.current) return;
    const next = clone(dbRef.current);
    fn(next.config);
    dbRef.current = next;
    setDb(next);
    if (!configHeld.current) {
      configHeld.current = true;
      holdRef.current += 1;
    }
    clearTimeout(configTimer.current);
    configTimer.current = setTimeout(() => {
      configTimer.current = null;
      flushConfig();
    }, 300);
  }, [flushConfig]);

  const rememberSubmission = useCallback((coll, item) => {
    if (!dbRef.current) return;
    pendingIds.current.add(item.id);
    const next = clone(dbRef.current);
    const list = next.data[coll];
    const index = list.findIndex((row) => row.id === item.id);
    if (index >= 0) list[index] = { ...list[index], ...item };
    else list.push(item);
    dbRef.current = next;
    setDb(next);
    holdRef.current += 1;
    clearTimeout(configTimer.current);
    configTimer.current = null;
    const name = sessionRef.current.isAdmin ? '' : sessionRef.current.name;
    if (name && profileTimers.current[name]) {
      clearTimeout(profileTimers.current[name]);
      delete profileTimers.current[name];
    }
    enqueue(async () => {
      try {
        await saveConfigNow();
        if (name && profileHeld.current.has(name)) await saveProfileNow(name);
        await writeSubmission(firestore, coll, item, idsRef.current);
        pendingIds.current.delete(item.id);
      } catch (err) {
        pendingIds.current.delete(item.id);
        failSave(err);
      } finally {
        releaseHold();
        releaseConfigHold();
        if (name) releaseProfileHold(name);
      }
    });
  }, [enqueue, failSave, releaseConfigHold, releaseHold, releaseProfileHold, saveConfigNow, saveProfileNow]);

  const addItem = useCallback((coll, item) => {
    rememberSubmission(coll, item);
    return item;
  }, [rememberSubmission]);

  const updateItem = useCallback((coll, id, patch) => {
    const current = (dbRef.current?.data[coll] || []).find((row) => row.id === id);
    if (!current) return;
    rememberSubmission(coll, { ...current, ...patch });
  }, [rememberSubmission]);

  const updateUser = useCallback((mutator) => {
    const sess = sessionRef.current;
    if (sess.isAdmin) {
      setSession((prev) => {
        const next = clone(prev);
        const key = next.name || '_';
        next.users = next.users || {};
        if (!next.users[key]) next.users[key] = {};
        mutator(next.users[key]);
        return next;
      });
      return;
    }
    const name = sess.name;
    if (!name) return;
    const nextProfile = clone(profileRef.current[name] || emptyProfile());
    mutator(nextProfile);
    const nextProfiles = { ...profileRef.current, [name]: nextProfile };
    profileRef.current = nextProfiles;
    setProfiles(nextProfiles);
    if (!profileHeld.current.has(name)) {
      profileHeld.current.add(name);
      holdRef.current += 1;
    }
    clearTimeout(profileTimers.current[name]);
    profileTimers.current[name] = setTimeout(() => {
      delete profileTimers.current[name];
      flushProfile(name);
    }, 300);
  }, [flushProfile]);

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

  const setPin = useCallback((name, pin) => {
    setCfg((c) => {
      c.pins = c.pins || {};
      if (pin) c.pins[name] = pin;
      else delete c.pins[name];
    });
  }, [setCfg]);

  const hasPin = useCallback((name) => !!(dbRef.current?.config.pins || {})[name], []);
  const checkPin = useCallback((name, pin) => (dbRef.current?.config.pins || {})[name] === pin, []);
  const checkAdminPin = useCallback((pin) => (dbRef.current?.config.adminPin || '') === pin, []);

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
  const user = session.isAdmin
    ? ((session.users && session.users[session.name]) || {})
    : (profiles[me] || emptyProfile());

  const value = useMemo(() => ({
    db,
    dbError,
    cfg: db ? db.config : null,
    data: db ? db.data : null,
    session,
    user,
    ui,
    me,
    isAdmin: !!session.isAdmin,
    toast,
    confirm,
    patchUi,
    setCfg,
    addItem,
    updateItem,
    updateUser,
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
    db, dbError, session, user, ui, me, toast, confirm, patchUi, setCfg, addItem, updateItem, updateUser,
    setPin, hasPin, checkPin, checkAdminPin, signIn, signOut, isSectionOpen, setSectionOpen,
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
