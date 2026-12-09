import {
  collection, doc, onSnapshot, writeBatch,
} from 'firebase/firestore';

export const COLLECTIONS = [
  'participants',
  'agendaItems',
  'patterns',
  'cases',
  'rootCauses',
  'themeSets',
  'groups',
  'rooms',
  'breakout1Submissions',
  'breakout2Posts',
  'postcards',
  'notes',
];

function emptyCache() {
  const cache = { settings: null };
  COLLECTIONS.forEach((name) => { cache[name] = new Map(); });
  return cache;
}

function rows(map) {
  return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
}

function byOrder(list) {
  return list.slice().sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || String(a.id).localeCompare(String(b.id)));
}

function nameSlug(name) {
  const slug = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `p_${slug || 'person'}`;
}

function personName(id, fallback, namesById) {
  if (fallback) return fallback;
  if (id && namesById.get(id)) return namesById.get(id);
  return '';
}

export function assemble(cache) {
  const settings = cache.settings || {};
  const people = byOrder(rows(cache.participants));
  const namesById = new Map(people.map((p) => [p.id, p.displayName]));
  const idsByName = new Map(people.map((p) => [p.displayName, p.id]));

  const profiles = {};
  const participants = [];
  const pins = {};
  people.forEach((p) => {
    if (!p.displayName) return;
    participants.push(p.displayName);
    if (p.pin) pins[p.displayName] = p.pin;
    profiles[p.displayName] = {
      dismissAgenda: p.dismissAgendaAt ?? null,
      dismissGroups: p.dismissGroupsAt ?? null,
      b1: p.b1Draft ?? null,
      b1Thanks: !!p.b1Thanks,
    };
  });

  const agenda = { day1: [], day2: [] };
  const agendaDraft = { day1: [], day2: [] };
  byOrder(rows(cache.agendaItems)).forEach((item) => {
    const day = item.day === 'day2' ? 'day2' : 'day1';
    const entry = {
      id: String(item.id).replace(/^(live|draft)_/, ''),
      time: item.time || '',
      title: item.title || '',
      cat: item.category || 'Plenary',
    };
    (item.published ? agenda : agendaDraft)[day].push(entry);
  });

  const patterns = byOrder(rows(cache.patterns)).map((p) => ({ id: p.id, text: p.text || '' }));
  const cases = byOrder(rows(cache.cases)).map((c) => ({
    id: c.id,
    name: c.name || '',
    summary: c.summary || '',
    committed: c.committed || '',
    status: c.deliveryStatus || '',
  }));
  const causes = byOrder(rows(cache.rootCauses)).map((c) => ({ id: c.id, text: c.text || '' }));
  const themeSets = byOrder(rows(cache.themeSets)).map((s) => ({
    id: s.id,
    name: s.name || '',
    themes: (s.themes || []).map((t) => ({ id: t.id, name: t.name || '', note: t.note || '' })),
  }));
  const groups = byOrder(rows(cache.groups)).map((g) => ({
    id: g.id,
    name: g.name || '',
    setId: g.themeSetId || '',
    members: (g.memberIds || []).map((id) => namesById.get(id)).filter(Boolean),
  }));
  const rooms = byOrder(rows(cache.rooms)).map((r) => ({
    id: r.id,
    name: r.name || '',
    presenter: personName(r.presenterId, r.presenterName, namesById),
    summary: r.summary || '',
    open: !!r.open,
  }));

  const b1 = rows(cache.breakout1Submissions).map((r) => ({
    id: r.id,
    author: personName(r.participantId, r.authorName, namesById),
    ts: r.submittedAt || 0,
    answers: answersFromStore(r.answers, namesById),
  })).sort((a, b) => a.ts - b.ts);

  const b2 = rows(cache.breakout2Posts).map((p) => ({
    id: p.id,
    groupId: p.groupId,
    themeId: p.themeId,
    author: personName(p.authorId, p.authorName, namesById),
    ts: p.submittedAt || 0,
    edited: !!p.edited,
    q1: p.undermined || '',
    q2: p.changed || '',
    q3: p.exposed || '',
    actions: (p.actions || []).map((a) => ({
      text: a.text || '',
      owner: personName(a.ownerId, a.ownerName, namesById),
      due: a.due || '',
    })),
  })).sort((a, b) => a.ts - b.ts);

  const postcards = rows(cache.postcards).map((p) => ({
    id: p.id,
    author: personName(p.authorId, p.authorName, namesById),
    name: p.name || '',
    behaviour: p.behaviour || '',
    differently: p.differently || '',
    need: p.need || '',
    ts: p.updatedAt || 0,
  })).sort((a, b) => a.ts - b.ts);

  const notes = rows(cache.notes).map((n) => ({
    id: n.id,
    roomId: n.roomId,
    type: n.type,
    text: n.text || '',
    author: personName(n.authorId, n.authorName, namesById),
    ts: n.postedAt || 0,
  })).sort((a, b) => a.ts - b.ts);

  return {
    config: {
      released: {
        b1: !!settings.releaseB1,
        b2: !!settings.releaseB2,
        postcards: !!settings.releasePostcards,
        day2: !!settings.releaseDay2,
      },
      agenda,
      agendaDraft,
      agendaPublishedAt: settings.agendaPublishedAt ?? null,
      participants,
      pins,
      adminPin: settings.adminPin || '',
      b1: { patterns, cases, causes },
      themeSets,
      groups,
      groupsPublishedAt: settings.groupsPublishedAt ?? null,
      groupsDirty: !!settings.groupsDirty,
      rooms,
    },
    data: { b1, b2, postcards, notes },
    profiles,
    idsByName,
  };
}

function answersFromStore(answers, namesById) {
  const out = {};
  Object.entries(answers || {}).forEach(([caseId, a]) => {
    out[caseId] = {
      patterns: a.patterns || {},
      causes: a.causes || [],
      comment: a.comment || '',
      control: a.control || '',
      owner: personName(a.ownerId, a.ownerName, namesById),
      trigger: a.trigger || '',
    };
  });
  return out;
}

export function listenWorkshop(fs, onChange, onError) {
  const cache = emptyCache();
  const seen = new Set();
  const total = COLLECTIONS.length + 1;

  function emit(key) {
    seen.add(key);
    if (seen.size < total) return;
    if (!cache.settings) {
      onChange(null);
      return;
    }
    onChange(assemble(cache));
  }

  const unsubs = [];
  unsubs.push(onSnapshot(doc(fs, 'settings', 'workshop'), (snap) => {
    cache.settings = snap.exists() ? snap.data() : null;
    emit('settings');
  }, onError));
  COLLECTIONS.forEach((name) => {
    unsubs.push(onSnapshot(collection(fs, name), (snap) => {
      const next = new Map();
      snap.docs.forEach((d) => next.set(d.id, d.data()));
      cache[name] = next;
      emit(name);
    }, onError));
  });
  return () => unsubs.forEach((unsub) => unsub());
}

function same(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

async function commitOps(fs, ops) {
  const list = ops.filter(Boolean);
  for (let i = 0; i < list.length; i += 400) {
    const batch = writeBatch(fs);
    list.slice(i, i + 400).forEach((op) => {
      const ref = doc(fs, op.col, op.id);
      if (op.del) batch.delete(ref);
      else if (op.merge) batch.set(ref, op.data, { merge: true });
      else batch.set(ref, op.data);
    });
    if (list.slice(i, i + 400).length) await batch.commit();
  }
}

function settingsOf(cfg) {
  return {
    releaseB1: !!cfg.released.b1,
    releaseB2: !!cfg.released.b2,
    releasePostcards: !!cfg.released.postcards,
    releaseDay2: !!cfg.released.day2,
    agendaPublishedAt: cfg.agendaPublishedAt ?? null,
    groupsPublishedAt: cfg.groupsPublishedAt ?? null,
    groupsDirty: !!cfg.groupsDirty,
    adminPin: cfg.adminPin || '',
  };
}

function agendaRows(agenda, published) {
  const out = [];
  ['day1', 'day2'].forEach((day) => {
    (agenda[day] || []).forEach((it, sortOrder) => {
      out.push({
        id: `${published ? 'live' : 'draft'}_${it.id}`,
        data: {
          day,
          time: it.time || '',
          title: it.title || '',
          category: it.cat || 'Plenary',
          published,
          sortOrder,
        },
      });
    });
  });
  return out;
}

function diffDocs(col, before, after) {
  const ops = [];
  const prev = new Map(before.map((row) => [row.id, row.data]));
  const nextIds = new Set(after.map((row) => row.id));
  after.forEach((row) => {
    if (!same(prev.get(row.id), row.data)) ops.push({ col, id: row.id, data: row.data });
  });
  prev.forEach((_, id) => {
    if (!nextIds.has(id)) ops.push({ col, id, del: true });
  });
  return ops;
}

function ensureId(name, idsByName) {
  if (!name) return null;
  if (idsByName.has(name)) return idsByName.get(name);
  let id = nameSlug(name);
  const used = new Set(idsByName.values());
  if (used.has(id)) id = `${id}_${Math.random().toString(36).slice(2, 6)}`;
  idsByName.set(name, id);
  return id;
}

export async function writeConfig(fs, before, after, idsByName) {
  const ops = [];
  const prevSettings = settingsOf(before);
  const nextSettings = settingsOf(after);
  if (!same(prevSettings, nextSettings)) {
    ops.push({ col: 'settings', id: 'workshop', data: nextSettings, merge: true });
  }

  const prevPeople = new Map(before.participants.map((name, sortOrder) => [name, { pin: (before.pins || {})[name] || null, sortOrder }]));
  const keep = new Set();
  after.participants.forEach((name, sortOrder) => {
    const id = ensureId(name, idsByName);
    keep.add(id);
    const pin = (after.pins || {})[name] || null;
    const prev = prevPeople.get(name);
    if (!prev) {
      ops.push({
        col: 'participants',
        id,
        merge: true,
        data: {
          displayName: name,
          pin,
          sortOrder,
          dismissAgendaAt: null,
          dismissGroupsAt: null,
          b1Thanks: false,
          b1Draft: null,
        },
      });
    } else if (prev.pin !== pin || prev.sortOrder !== sortOrder) {
      ops.push({ col: 'participants', id, merge: true, data: { displayName: name, pin, sortOrder } });
    }
  });
  before.participants.forEach((name) => {
    if (after.participants.includes(name)) return;
    const id = idsByName.get(name);
    if (id) {
      ops.push({ col: 'participants', id, del: true });
      idsByName.delete(name);
      keep.delete(id);
    }
  });

  ops.push(...diffDocs('agendaItems', agendaRows(before.agenda, true).concat(agendaRows(before.agendaDraft, false)), agendaRows(after.agenda, true).concat(agendaRows(after.agendaDraft, false))));
  ops.push(...diffDocs('patterns', (before.b1.patterns || []).map((p, sortOrder) => ({ id: p.id, data: { text: p.text || '', sortOrder } })), (after.b1.patterns || []).map((p, sortOrder) => ({ id: p.id, data: { text: p.text || '', sortOrder } }))));
  ops.push(...diffDocs('cases', (before.b1.cases || []).map((c, sortOrder) => ({
    id: c.id,
    data: { name: c.name || '', summary: c.summary || '', committed: c.committed || '', deliveryStatus: c.status || '', sortOrder },
  })), (after.b1.cases || []).map((c, sortOrder) => ({
    id: c.id,
    data: { name: c.name || '', summary: c.summary || '', committed: c.committed || '', deliveryStatus: c.status || '', sortOrder },
  }))));
  ops.push(...diffDocs('rootCauses', (before.b1.causes || []).map((c, sortOrder) => ({ id: c.id, data: { text: c.text || '', sortOrder } })), (after.b1.causes || []).map((c, sortOrder) => ({ id: c.id, data: { text: c.text || '', sortOrder } }))));
  ops.push(...diffDocs('themeSets', (before.themeSets || []).map((s, sortOrder) => ({
    id: s.id,
    data: { name: s.name || '', sortOrder, themes: (s.themes || []).map((t) => ({ id: t.id, name: t.name || '', note: t.note || '' })) },
  })), (after.themeSets || []).map((s, sortOrder) => ({
    id: s.id,
    data: { name: s.name || '', sortOrder, themes: (s.themes || []).map((t) => ({ id: t.id, name: t.name || '', note: t.note || '' })) },
  }))));
  ops.push(...diffDocs('groups', (before.groups || []).map((g, sortOrder) => ({
    id: g.id,
    data: {
      name: g.name || '',
      themeSetId: g.setId || '',
      memberIds: (g.members || []).map((n) => idsByName.get(n)).filter(Boolean),
      sortOrder,
    },
  })), (after.groups || []).map((g, sortOrder) => ({
    id: g.id,
    data: {
      name: g.name || '',
      themeSetId: g.setId || '',
      memberIds: (g.members || []).map((n) => idsByName.get(n)).filter(Boolean),
      sortOrder,
    },
  }))));
  ops.push(...diffDocs('rooms', (before.rooms || []).map((r, sortOrder) => ({
    id: r.id,
    data: {
      name: r.name || '',
      presenterId: idsByName.get(r.presenter) || null,
      presenterName: r.presenter || '',
      summary: r.summary || '',
      open: !!r.open,
      sortOrder,
    },
  })), (after.rooms || []).map((r, sortOrder) => ({
    id: r.id,
    data: {
      name: r.name || '',
      presenterId: idsByName.get(r.presenter) || null,
      presenterName: r.presenter || '',
      summary: r.summary || '',
      open: !!r.open,
      sortOrder,
    },
  }))));

  await commitOps(fs, ops);
}

function refOf(name, idsByName) {
  return {
    id: idsByName.get(name) || null,
    name: name || '',
  };
}

function answersToStore(answers, idsByName) {
  const out = {};
  Object.entries(answers || {}).forEach(([caseId, a]) => {
    const owner = refOf(a.owner, idsByName);
    out[caseId] = {
      patterns: a.patterns || {},
      causes: a.causes || [],
      comment: a.comment || '',
      control: a.control || '',
      ownerId: owner.id,
      ownerName: owner.name,
      trigger: a.trigger || '',
    };
  });
  return out;
}

export function submissionDoc(coll, item, idsByName) {
  const author = refOf(item.author, idsByName);
  if (coll === 'b1') {
    return {
      col: 'breakout1Submissions',
      data: {
        participantId: author.id,
        authorName: author.name,
        submittedAt: item.ts || Date.now(),
        answers: answersToStore(item.answers, idsByName),
      },
    };
  }
  if (coll === 'b2') {
    return {
      col: 'breakout2Posts',
      data: {
        groupId: item.groupId,
        themeId: item.themeId,
        authorId: author.id,
        authorName: author.name,
        submittedAt: item.ts || Date.now(),
        edited: !!item.edited,
        undermined: item.q1 || '',
        changed: item.q2 || '',
        exposed: item.q3 || '',
        actions: (item.actions || []).map((a) => {
          const owner = refOf(a.owner, idsByName);
          return { text: a.text || '', ownerId: owner.id, ownerName: owner.name, due: a.due || '' };
        }),
      },
    };
  }
  if (coll === 'postcards') {
    return {
      col: 'postcards',
      data: {
        authorId: author.id,
        authorName: author.name,
        name: item.name || '',
        behaviour: item.behaviour || '',
        differently: item.differently || '',
        need: item.need || '',
        updatedAt: item.ts || Date.now(),
      },
    };
  }
  return {
    col: 'notes',
    data: {
      roomId: item.roomId,
      authorId: author.id,
      authorName: author.name,
      type: item.type,
      text: item.text || '',
      postedAt: item.ts || Date.now(),
    },
  };
}

export async function writeSubmission(fs, coll, item, idsByName) {
  const docData = submissionDoc(coll, item, idsByName);
  await commitOps(fs, [{ col: docData.col, id: item.id, data: docData.data }]);
}

export async function writeProfile(fs, name, profile, idsByName) {
  const id = idsByName.get(name);
  if (!id) return;
  await commitOps(fs, [{
    col: 'participants',
    id,
    merge: true,
    data: {
      dismissAgendaAt: profile.dismissAgenda ?? null,
      dismissGroupsAt: profile.dismissGroups ?? null,
      b1Thanks: !!profile.b1Thanks,
      b1Draft: profile.b1 || null,
    },
  }]);
}
