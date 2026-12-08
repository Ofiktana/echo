import { ADMIN_PIN, SCHEMA_VERSION, STORAGE_KEY } from './constants';
import { clone, uid } from '../utils/helpers';

function seededRandom(seed) {
  return function next() {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildDemoData() {
  const participants = [
    'Adaeze O.', 'Babatunde A.', 'Chinedu E.', 'Damilola K.', 'Emeka N.', 'Funmilayo B.', 'Gbenga O.', 'Halima S.', 'Ifeanyi U.',
    'Jumoke A.', 'Kelechi I.', 'Lanre F.', 'Musa I.', 'Ngozi C.', 'Obinna M.', 'Olumide T.', 'Precious E.', 'Rukayat B.', 'Segun D.',
    'Temitope A.', 'Uche O.', 'Victoria E.', 'Wale A.', 'Yetunde O.', 'Zainab M.', 'Ikechukwu N.', 'Bisola F.',
  ];
  const pins = { 'Adaeze O.': '1111', 'Babatunde A.': '2222', 'Funmilayo B.': '3333' };

  const ag = (time, title, cat) => ({ id: uid('ag'), time, title, cat });
  const day1 = [
    ag('08:00', 'Registration & coffee', 'Activity'),
    ag('08:30', 'Welcome & workshop objectives', 'Plenary'),
    ag('08:45', 'Safety moment', 'Plenary'),
    ag('09:00', 'Keynote: Delivering on what we commit', 'Plenary'),
    ag('09:45', 'Stretch break', 'Stretch Break'),
    ag('10:00', 'Case study walkthrough: five 2026 commitments', 'Case Study'),
    ag('10:45', 'Breakout 1 – From Recurring Patterns to Root Causes (60 min)', 'Breakout'),
    ag('11:45', 'Stretch break', 'Stretch Break'),
    ag('12:00', 'Lunch', 'Lunch'),
    ag('13:00', 'Breakout 1 debrief', 'Plenary'),
    ag('13:45', '2027 readiness briefing', 'Plenary'),
    ag('14:30', 'Breakout 2 – 2027 Delivery Readiness', 'Breakout'),
    ag('15:45', 'Stretch break', 'Stretch Break'),
    ag('16:00', 'Commitment postcards', 'Activity'),
    ag('16:30', 'Day 1 close', 'Plenary'),
  ];
  const day2 = [
    ag('08:30', 'Safety moment', 'Plenary'),
    ag('08:45', 'Our mandate for 2027', 'Plenary'),
    ag('09:30', 'Evidence: 2026 delivery review', 'Case Study'),
    ag('10:30', 'Stretch break', 'Stretch Break'),
    ag('10:45', 'Readiness walk-through by challenge area', 'Activity'),
    ag('12:30', 'Lunch', 'Lunch'),
    ag('13:30', 'Actions & owners', 'Breakout'),
    ag('15:00', 'Close & next steps', 'Plenary'),
  ];

  const patterns = [
    { id: 'p1', text: 'Commitment made before end-to-end readiness was secured' },
    { id: 'p2', text: 'Scope, specification or approvals matured after commitment' },
    { id: 'p3', text: 'Critical equipment, materials or marine resources not secured' },
    { id: 'p4', text: 'Dependencies on other teams or contractors not actively managed' },
    { id: 'p5', text: 'Early warning signs seen but not escalated in time' },
    { id: 'p6', text: 'No single accountable owner for end-to-end delivery' },
  ];
  const cases = [
    { id: 'c1', name: 'Yoho restoration', summary: 'Restore Yoho production after the extended shut-in and topsides repair scope.', committed: 'Restart by April 2026', status: 'Not restarted' },
    { id: 'c2', name: 'Etim Mopu start-up', summary: 'Start up the Etim mobile offshore production unit to bring shut-in volumes back.', committed: 'Start-up March 2026', status: 'Barge not on location' },
    { id: 'c3', name: 'BRT', summary: 'Bring the BRT facility on stream as committed in the 2026 business plan.', committed: 'Start-up July 2026', status: 'Not started up' },
    { id: 'c4', name: 'Dredging', summary: 'Channel dredging campaign to secure year-round marine access to the location.', committed: 'Start July 2026, finish February 2027', status: 'Start slipped' },
    { id: 'c5', name: 'Fire trucks', summary: 'Procure replacement fire trucks to restore emergency response capability.', committed: 'Procure in 2026', status: 'Now forecast 2027' },
  ];
  const causes = [
    'Lack of competence', 'Lack of leadership steer', 'Workforce shortage', 'Inability to delegate', 'Culture of silence',
    'Unclear accountability', 'Long procurement lead times', 'Budget approval delays', 'Over-optimistic planning', 'Weak interface management',
    'Late risk escalation', 'Competing priorities',
  ].map((t, i) => ({ id: 'rc' + (i + 1), text: t }));

  const themeSets = [
    { id: 'ts1', name: 'Wells delivery', themes: [
      { id: 't1', name: 'Drilling (rig)', rag: 'R', note: 'Rig contract signed but mobilisation date not confirmed; long-lead wellheads still in transit.' },
      { id: 't2', name: 'Workover / wellwork barge', rag: 'A', note: 'Barge identified; certification and crew readiness to be verified before Q1 campaign.' },
    ] },
    { id: 'ts2', name: 'Integrity & projects', themes: [
      { id: 't3', name: 'Integrity shutdowns', rag: 'A', note: 'Shutdown windows agreed; material call-off for two platforms still open.' },
      { id: 't4', name: 'Key projects', rag: 'R', note: 'Two projects lack approved FID packages; engineering resourcing below plan.' },
    ] },
    { id: 'ts3', name: 'Operations', themes: [
      { id: 't5', name: 'JIV', rag: 'A', note: 'JIV budget alignment pending with partners; cash-call timing risk for H1.' },
      { id: 't6', name: 'Operations & maintenance', rag: 'G', note: 'PM compliance at 88%; critical spares list refreshed and funded.' },
    ] },
    { id: 'ts4', name: 'Production', themes: [
      { id: 't7', name: 'Production & quick wins', rag: 'G', note: 'Gas-lift optimisation and choke reviews already adding volumes; keep momentum.' },
      { id: 't8', name: 'Exploration', rag: 'A', note: 'Prospect maturation on track; seismic reprocessing contract awaiting award.' },
    ] },
  ];
  const groups = [
    { id: 'gA', name: 'Group A', setId: 'ts1', members: participants.slice(0, 5) },
    { id: 'gB', name: 'Group B', setId: 'ts2', members: participants.slice(5, 10) },
    { id: 'gC', name: 'Group C', setId: 'ts3', members: participants.slice(10, 15) },
    { id: 'gD', name: 'Group D', setId: 'ts4', members: participants.slice(15, 20) },
  ];
  const rooms = [
    { id: 'r1', name: 'Drilling rig & wells', presenter: 'Chinedu E.', rag: 'R', summary: 'Rig mobilisation and long-lead well materials are the critical path for Q2 spud.', open: false },
    { id: 'r2', name: 'Workover', presenter: 'Halima S.', rag: 'A', summary: 'Barge secured in principle; crew competence and certification checks outstanding.', open: false },
    { id: 'r3', name: 'Subsurface maturation', presenter: 'Olumide T.', rag: 'A', summary: 'Two of five candidates need updated static models before well proposals.', open: false },
    { id: 'r4', name: 'Topsides readiness & flowlines', presenter: 'Ngozi C.', rag: 'R', summary: 'Flowline replacement scope not fully defined; tie-in windows depend on shutdown plan.', open: false },
    { id: 'r5', name: 'Design engineering', presenter: 'Segun D.', rag: 'G', summary: 'Design basis frozen for priority scopes; reviews scheduled with operations.', open: false },
    { id: 'r6', name: 'Marine vessels', presenter: 'Kelechi I.', rag: 'A', summary: 'Vessel pool tight in H1; contract extensions under negotiation.', open: false },
  ];

  const rnd = seededRandom(2026);
  const pBias = { p1: 0.86, p2: 0.7, p3: 0.6, p4: 0.52, p5: 0.42, p6: 0.3 };
  const caseAdj = { c1: 0.05, c2: 0.1, c3: 0, c4: -0.05, c5: -0.12 };
  const causeW = [5, 9, 6, 3, 7, 8, 7, 4, 8, 5, 6, 3];
  const comments = [
    'Restart date was set before the compressor overhaul scope was approved.', 'Barge contract was still in tendering when the March date was announced.',
    'Nobody owned the interface between projects and operations for the tie-in.', 'Long-lead valves ordered late; vendor quoted 32 weeks.',
    'Issues raised in weekly calls but no escalation route to leadership.', 'Budget approval took four months after commitment.',
    'Marine permits and dredging spread not secured before the start date.', 'Fire truck specification changed twice after the commitment.',
    'Workforce stretched across three campaigns at the same time.', 'Poor execution', 'Contractor issue', 'Lack of collaboration',
    'Readiness checklist was not used before committing dates to the board.', 'Leadership steer came late and priorities kept shifting.',
  ];
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  function pickCauses() {
    const n = 3 + Math.floor(rnd() * 3);
    const chosen = new Set();
    while (chosen.size < n) {
      const total = causeW.reduce((a, b) => a + b, 0);
      let r = rnd() * total;
      for (let i = 0; i < causeW.length; i += 1) {
        r -= causeW[i];
        if (r <= 0) { chosen.add(causes[i].id); break; }
      }
    }
    return Array.from(chosen);
  }
  const controls = [
    'Stage-gate readiness review before any date is committed', 'Long-lead items tracked weekly at leadership meeting',
    'Single accountable owner named in every commitment', 'Marine resource plan signed off before commitment', 'Approval maturity check in business plan',
  ];
  const triggers = [
    'Contract not awarded 12 weeks before start', 'Critical material ETA slips > 2 weeks', 'Approval outstanding at 60 days to start',
    'Two consecutive missed milestones', 'Vessel not confirmed 8 weeks ahead',
  ];
  const b1 = [];
  for (let i = 0; i < 15; i += 1) {
    const answers = {};
    cases.forEach((c) => {
      const pat = {};
      patterns.forEach((p) => { pat[p.id] = rnd() < Math.min(0.97, pBias[p.id] + caseAdj[c.id]) ? 'yes' : 'no'; });
      answers[c.id] = {
        patterns: pat,
        causes: pickCauses(),
        comment: rnd() < 0.55 ? pick(comments) : '',
        control: pick(controls),
        owner: pick(participants),
        trigger: pick(triggers),
      };
    });
    b1.push({ id: 'b1_seed' + i, author: participants[(i * 2) % participants.length], ts: Date.now() - (15 - i) * 600000, answers });
  }

  const b2 = [
    { id: 'b2_s1', groupId: 'gA', themeId: 't1', author: 'Adaeze O.', ts: Date.now() - 5e6, q1: 'Rig contract signed late; wellheads ordered after the spud date was announced.', q2: 'Long-lead tracker now reviewed weekly.', q3: 'Rig mobilisation date still unconfirmed.', actions: [{ text: 'Confirm rig mobilisation date with contractor', owner: 'Chinedu E.', due: '2027-01-31' }] },
    { id: 'b2_s2', groupId: 'gB', themeId: 't4', author: 'Funmilayo B.', ts: Date.now() - 4e6, q1: 'Projects committed before FID packages were mature.', q2: 'Stage-gate checklist introduced.', q3: 'Engineering resourcing below plan.', actions: [{ text: 'Approve engineering resourcing plan', owner: 'Segun D.', due: '2027-02-15' }, { text: 'Complete FID packages for top 2 projects', owner: 'Halima S.', due: '2027-03-31' }] },
    { id: 'b2_s3', groupId: 'gC', themeId: 't5', author: 'Kelechi I.', ts: Date.now() - 3e6, q1: 'JIV cash calls lagged behind activity plan.', q2: 'Monthly partner alignment meeting set up.', q3: 'H1 cash-call timing.', actions: [{ text: 'Agree H1 cash-call schedule with partners', owner: 'Lanre F.', due: '2027-01-20' }] },
    { id: 'b2_s4', groupId: 'gD', themeId: 't7', author: 'Olumide T.', ts: Date.now() - 2e6, q1: 'Quick wins competed with major projects for the same crews.', q2: 'Dedicated optimisation crew agreed.', q3: 'Spares for gas-lift valves.', actions: [{ text: 'Ring-fence optimisation crew for Q1', owner: 'Yetunde O.', due: '2027-01-15' }, { text: 'Fund gas-lift valve spares', owner: 'Precious E.', due: '2027-02-28' }] },
  ];
  const postcards = [
    { id: 'pc1', author: 'Babatunde A.', name: 'Babatunde A.', behaviour: 'We accepted dates before checking materials were on the ground.', differently: 'Ask for the readiness checklist before I sign off any date.', need: 'Back me when I push a date out for good reasons.', ts: Date.now() - 4e6 },
    { id: 'pc2', author: 'Ngozi C.', name: 'Ngozi C.', behaviour: 'Bad news travelled slowly in my team.', differently: 'Open every weekly with "what is at risk?".', need: 'Respond to early warnings without blame.', ts: Date.now() - 3e6 },
    { id: 'pc3', author: 'Wale A.', name: 'Wale A.', behaviour: 'I held decisions that my leads could have made.', differently: 'Delegate approvals under my threshold to supervisors.', need: 'Clear delegation of authority guidance.', ts: Date.now() - 2e6 },
    { id: 'pc4', author: 'Zainab M.', name: 'Zainab M.', behaviour: 'Interfaces with marine were assumed, not agreed.', differently: 'Hold a joint plan review with marine monthly.', need: 'One marine priority list for the whole asset.', ts: Date.now() - 1e6 },
  ];
  const notes = [
    { id: 'n1', roomId: 'r1', type: 'gap', text: 'No confirmed rig move date in the plan.', author: 'Emeka N.', ts: Date.now() - 4e6 },
    { id: 'n2', roomId: 'r1', type: 'help', text: 'Need procurement to expedite wellhead clearance.', author: 'Musa I.', ts: Date.now() - 3e6 },
    { id: 'n3', roomId: 'r4', type: 'concern', text: 'Flowline scope may grow after inspection.', author: 'Uche O.', ts: Date.now() - 2e6 },
    { id: 'n4', roomId: 'r6', type: 'action', text: 'Pool vessels across assets with a single weekly schedule.', author: 'Victoria E.', ts: Date.now() - 1e6 },
  ];

  return {
    version: SCHEMA_VERSION,
    config: {
      released: { b1: false, b2: false, postcards: false, day2: false },
      agenda: { day1: clone(day1), day2: clone(day2) },
      agendaDraft: { day1, day2 },
      agendaPublishedAt: null,
      nowHighlight: { day1: true, day2: true },
      participants,
      pins,
      adminPin: ADMIN_PIN,
      b1: { patterns, cases, causes },
      themeSets,
      groups,
      groupsPublishedAt: null,
      groupsDirty: false,
      rooms,
    },
    data: { b1, b2, postcards, notes },
  };
}

let cachedSeed = null;

export function readStoredDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d && d.version === SCHEMA_VERSION && d.config && d.data) return d;
  } catch (e) { /* storage blocked or corrupt */ }
  return null;
}

export function loadInitialDb() {
  const existing = readStoredDb();
  if (existing) return existing;
  if (!cachedSeed) cachedSeed = buildDemoData();
  return clone(cachedSeed);
}
