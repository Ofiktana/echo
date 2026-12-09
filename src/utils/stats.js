import { NOTE_TYPES, SECTIONS } from '../data/constants';
import { findTheme, groupById } from './helpers';

export function b1Stats(cfg, responses) {
  const { patterns, cases, causes } = cfg.b1;
  const matrix = {};
  const causeCount = {};
  causes.forEach((c) => { causeCount[c.id] = 0; });
  patterns.forEach((p) => {
    matrix[p.id] = {};
    cases.forEach((c) => {
      let y = 0;
      let n = 0;
      responses.forEach((r) => {
        const a = r.answers[c.id];
        if (a && a.patterns[p.id]) {
          n += 1;
          if (a.patterns[p.id] === 'yes') y += 1;
        }
      });
      matrix[p.id][c.id] = n ? Math.round((y / n) * 100) : 0;
    });
  });
  responses.forEach((r) => cases.forEach((c) => {
    const a = r.answers[c.id];
    if (a) a.causes.forEach((id) => { if (id in causeCount) causeCount[id] += 1; });
  }));
  const patternRank = patterns.map((p) => ({
    label: p.text,
    v: Math.round(cases.reduce((s, c) => s + matrix[p.id][c.id], 0) / (cases.length || 1)),
  })).sort((a, b) => b.v - a.v);
  const causeRank = causes.map((c) => ({ label: c.text, v: causeCount[c.id] })).sort((a, b) => b.v - a.v);
  return { matrix, patternRank, causeRank, n: responses.length };
}

export function wordFreq(texts) {
  const stop = new Set('the a an and or of to in on for with was were is are be been not no but by at as it its this that from we our they their there had has have before after than then into out up so all any can more most only one two very when what which who will would should could i my me us also still same over under about'.split(' '));
  const f = {};
  texts.forEach((t) => String(t).toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).forEach((w) => {
    if (w.length > 2 && !stop.has(w) && !/^\d+$/.test(w)) f[w] = (f[w] || 0) + 1;
  }));
  return Object.entries(f).sort((a, b) => b[1] - a[1]).slice(0, 45);
}

export function allActions(cfg, posts) {
  const out = [];
  posts.forEach((p) => {
    const ft = findTheme(cfg, p.themeId);
    const g = groupById(cfg, p.groupId);
    (p.actions || []).forEach((a) => out.push({
      text: a.text,
      owner: a.owner,
      due: a.due,
      theme: ft ? ft.theme.name : '',
      group: g ? g.name : '',
      by: p.author,
    }));
  });
  return out;
}

export function adminStatus(db) {
  const c = db.config;
  const d = db.data;
  const rel = SECTIONS.filter((s) => c.released[s.id]).length;
  const openRooms = c.rooms.filter((r) => r.open).length;
  const assigned = c.groups.reduce((n, g) => n + g.members.length, 0);
  const dirtyAgenda = JSON.stringify(c.agendaDraft) !== JSON.stringify(c.agenda);
  const pinsSet = c.participants.filter((p) => !!(c.pins || {})[p]).length;
  return {
    sessions: `${rel} of 4 released · ${openRooms} of ${c.rooms.length} rooms open`,
    agenda: `${(c.agendaDraft.day1 || []).length + (c.agendaDraft.day2 || []).length} activities · ${dirtyAgenda ? 'unpublished changes' : (c.agendaPublishedAt ? 'published' : 'not published')}`,
    participants: `${c.participants.length} participants · ${pinsSet} PINs set · ${c.participants.length - pinsSet} first-time`,
    content: `Breakout 1: ${c.b1.patterns.length} patterns · ${c.b1.cases.length} cases · ${c.b1.causes.length} root causes · Breakout 2: ${c.themeSets.length} theme sets`,
    groups: `${c.groups.length} groups · ${assigned} assigned · ${c.groupsPublishedAt ? (c.groupsDirty ? 'changed since publish' : 'published') : 'not published'}`,
    rooms: `${c.rooms.length} rooms · ${openRooms} open`,
    data: `${d.b1.length + d.b2.length + d.postcards.length + d.notes.length} submissions`,
  };
}
