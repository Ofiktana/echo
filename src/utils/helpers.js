import { VAGUE_PHRASES } from '../data/constants';

export function uid(p) {
  return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

export function toMin(t) {
  const m = /^(\d{1,2}):(\d{2})/.exec(t || '');
  return m ? (+m[1]) * 60 + (+m[2]) : null;
}

export function sortAgenda(a) {
  return a.slice().sort((x, y) => (toMin(x.time) ?? 9999) - (toMin(y.time) ?? 9999));
}

export function catKey(c) {
  return String(c || '').replace(/\s+/g, '');
}

export function fmtTs(ts) {
  try {
    return new Date(ts).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return '';
  }
}

export function fmtDate(d) {
  if (!d) return '';
  const dt = new Date(d + 'T00:00:00');
  return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getPath(o, p) {
  return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
}

export function setPath(o, p, v) {
  const ks = p.split('.');
  const last = ks.pop();
  const t = ks.reduce((a, k) => a[k], o);
  t[last] = v;
}

export function sameName(a, b) {
  return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase();
}

export function plural(n, w) {
  return n + ' ' + w + (n === 1 ? '' : 's');
}

export function initials(n) {
  return String(n || '?').replace(/\./g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
}

export function isPin(v) {
  return /^\d{4}$/.test(String(v || ''));
}

export function isVague(text) {
  const t = String(text || '').trim().toLowerCase();
  if (!t) return false;
  const words = t.split(/\s+/).length;
  return (VAGUE_PHRASES.some((p) => t.includes(p)) && words < 14) || words < 4;
}

export function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

export function joinList(a) {
  return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
}

export function ragSym(r) {
  return r === 'R' ? '●' : r === 'A' ? '▲' : '■';
}

export function isTyping() {
  const a = document.activeElement;
  return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.type !== 'checkbox' && a.type !== 'radio');
}

export function themeSetOf(cfg, id) {
  return cfg.themeSets.find((s) => s.id === id);
}

export function findTheme(cfg, id) {
  for (const s of cfg.themeSets) {
    const t = s.themes.find((x) => x.id === id);
    if (t) return { set: s, theme: t };
  }
  return null;
}

export function groupById(cfg, id) {
  return cfg.groups.find((g) => g.id === id);
}

export function myGroup(cfg, name) {
  if (!cfg.groupsPublishedAt) return null;
  return cfg.groups.find((g) => g.members.some((m) => sameName(m, name))) || null;
}

export function blankAnswer() {
  return { patterns: {}, causes: [], comment: '', control: '', owner: '', trigger: '' };
}

export function blankB2() {
  return { q1: '', q2: '', q3: '', actions: [{ text: '', owner: '', due: '' }], editId: null };
}
