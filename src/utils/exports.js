import { NOTE_TYPES } from '../data/constants';
import { downloadCsv } from './csv';
import { findTheme, groupById } from './helpers';
import { allActions } from './stats';

export function runExport(what, cfg, data) {
  if (what === 'b1') return exportB1(cfg, data);
  if (what === 'b2') return exportB2(cfg, data);
  if (what === 'actions') return exportActions(cfg, data);
  if (what === 'postcards') return exportPostcards(data);
  if (what === 'notes') return exportNotes(cfg, data);
  return 0;
}

function exportB1(cfg, data) {
  const { patterns, cases, causes } = cfg.b1;
  const cn = (id) => (causes.find((c) => c.id === id) || {}).text || id;
  const rows = [['Response ID', 'Submitted', 'Submitted by', 'Case', ...patterns.map((p) => p.text), 'Root causes', 'Comment', '2027 control', 'Owner', 'Early-warning trigger']];
  data.b1.forEach((r) => cases.forEach((c) => {
    const a = r.answers[c.id];
    if (!a) return;
    rows.push([
      r.id, new Date(r.ts).toISOString(), r.author, c.name,
      ...patterns.map((p) => (a.patterns[p.id] === 'yes' ? 'Yes' : a.patterns[p.id] === 'no' ? 'No' : '')),
      a.causes.map(cn).join('; '), a.comment, a.control, a.owner, a.trigger,
    ]);
  }));
  return { name: 'breakout1-responses', count: downloadCsv('breakout1-responses', rows) };
}

function exportB2(cfg, data) {
  const rows = [['Post ID', 'Submitted', 'Author', 'Group', 'Theme set', 'Theme', 'What undermined delivery in 2026', 'What has changed so far', 'What remains exposed', 'Number of actions']];
  data.b2.forEach((p) => {
    const ft = findTheme(cfg, p.themeId);
    const g = groupById(cfg, p.groupId);
    rows.push([p.id, new Date(p.ts).toISOString(), p.author, g ? g.name : '', ft ? ft.set.name : '', ft ? ft.theme.name : '', p.q1, p.q2, p.q3, (p.actions || []).length]);
  });
  return { name: 'breakout2-posts', count: downloadCsv('breakout2-posts', rows) };
}

function exportActions(cfg, data) {
  const rows = [['Action', 'Owner', 'Due date', 'Theme', 'Group', 'Raised by']];
  allActions(cfg, data.b2).forEach((a) => rows.push([a.text, a.owner, a.due, a.theme, a.group, a.by]));
  return { name: 'breakout2-actions', count: downloadCsv('breakout2-actions', rows) };
}

function exportPostcards(data) {
  const rows = [['Name', 'Behaviour that undermined delivery in 2026', 'What I will do differently from Monday', 'What I need from this team', 'Posted by', 'Updated']];
  data.postcards.forEach((p) => rows.push([p.name, p.behaviour, p.differently, p.need, p.author, new Date(p.ts).toISOString()]));
  return { name: 'postcards', count: downloadCsv('postcards', rows) };
}

function exportNotes(cfg, data) {
  const rows = [['Room', 'Presenter', 'Type', 'Note', 'Posted by', 'Posted']];
  data.notes.forEach((n) => {
    const r = cfg.rooms.find((x) => x.id === n.roomId) || {};
    rows.push([r.name || '', r.presenter || '', (NOTE_TYPES.find((t) => t.id === n.type) || {}).label || n.type, n.text, n.author, new Date(n.ts).toISOString()]);
  });
  return { name: 'day2-notes', count: downloadCsv('day2-notes', rows) };
}
