import { useRef, useState } from 'react';
import {
  Box, Button, Flex, FormControl, FormLabel, Grid, Heading, IconButton, Input, Select, Text, Textarea, VisuallyHidden,
} from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { CATEGORIES, MAX_GROUPS, MAX_MEMBERS, RAG, SECTIONS } from '../../data/constants';
import { useApp } from '../../context/AppContext';
import { useBind } from '../../hooks/useBind';
import { getPath, isPin, joinList, plural, sortAgenda, toMin, uid } from '../../utils/helpers';
import { adminStatus, allActions } from '../../utils/stats';
import { runExport } from '../../utils/exports';
import { Hint, KpiGrid, Panel, PersonSelect, RememberAccordion, SwitchRow } from '../ui';

function Pane({ slug, help, accordion, children }) {
  const { db, expandSections, collapseSections } = useApp();
  const status = adminStatus(db)[slug];
  return (
    <Box as="section" aria-labelledby="pane-h">
      <Flex justify="space-between" align="flex-start" gap={3} wrap="wrap">
        <Box>
          <Heading as="h2" id="pane-h" size="md">{labelFor(slug)}</Heading>
          <Text id="pane-stat" color="brand.greenD" fontWeight="700" fontSize="sm">{status}</Text>
        </Box>
        {accordion ? (
          <Flex gap={2} wrap="wrap">
            <Button size="sm" onClick={expandSections}>Expand all</Button>
            <Button size="sm" onClick={collapseSections}>Collapse all</Button>
          </Flex>
        ) : null}
      </Flex>
      <Box bg="white" border="1px solid" borderColor="brand.line" borderRadius="10px" px={3} py={2} color="brand.muted" fontSize="sm" my={3}>{help}</Box>
      {children}
    </Box>
  );
}

function labelFor(slug) {
  const map = {
    sessions: 'Sessions', agenda: 'Agenda', participants: 'Participants & PINs', content: 'Content',
    groups: 'Groups', rooms: 'Day 2 rooms', data: 'Data & export',
  };
  return map[slug] || slug;
}

function RagSelect({ id, path }) {
  const { value, change } = useBind();
  return (
    <Select id={id} value={value(path)} onChange={change(path)} bg="white">
      {Object.entries(RAG).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
    </Select>
  );
}

export function SessionsPane() {
  const { cfg } = useApp();
  const { value, change } = useBind();
  return (
    <Pane slug="sessions" help="Release a section and it appears for everyone at once. Open Day 2 rooms one by one as each lead presents.">
      <Panel mb={3.5}>
        <Heading as="h3" size="sm" mb={1}>Day 1</Heading>
        {SECTIONS.filter((s) => s.day === 1).map((s) => (
          <SwitchRow
            key={s.id}
            id={`rel-${s.id}`}
            label={s.label}
            hint={value(`released.${s.id}`) ? 'Released – visible to everyone' : 'Locked'}
            isChecked={!!value(`released.${s.id}`)}
            onChange={change(`released.${s.id}`, { toastRel: s.label })}
          />
        ))}
      </Panel>
      <Panel>
        <Heading as="h3" size="sm" mb={1}>Day 2</Heading>
        {SECTIONS.filter((s) => s.day === 2).map((s) => (
          <SwitchRow
            key={s.id}
            id={`rel-${s.id}`}
            label={s.label}
            hint={value(`released.${s.id}`) ? 'Released – visible to everyone' : 'Locked'}
            isChecked={!!value(`released.${s.id}`)}
            onChange={change(`released.${s.id}`, { toastRel: s.label })}
          />
        ))}
        <Heading as="h4" size="sm" mt={4} mb={1}>Challenge rooms</Heading>
        {cfg.rooms.map((r, i) => (
          <SwitchRow
            key={r.id}
            id={`ro-${r.id}`}
            label={r.name}
            hint={r.open ? 'Open for notes' : 'Locked'}
            isChecked={!!r.open}
            onChange={change(`rooms.${i}.open`, { toastRoom: r.name })}
          />
        ))}
      </Panel>
    </Pane>
  );
}

export function AgendaPane() {
  const { cfg, setCfg, confirm, toast, updateUser } = useApp();
  const { value, change } = useBind();

  async function remove(day, index, title) {
    const ok = await confirm('This cannot be undone.', { title: 'Delete this activity?', ok: 'Delete', danger: true });
    if (!ok) return;
    setCfg((c) => c.agendaDraft[day].splice(index, 1));
    toast('Activity deleted');
  }

  return (
    <Pane slug="agenda" accordion help={'Edit the draft below – participants see nothing until you click "Publish & notify".'}>
      {['day1', 'day2'].map((day) => (
        <RememberAccordion key={day} id={`ag-${day}`} title={day === 'day1' ? 'Day 1 agenda' : 'Day 2 agenda'}>
          <SwitchRow
            id={`hl-${day}`}
            label="“Happening now / Up next” highlight"
            isChecked={!!cfg.nowHighlight[day]}
            onChange={change(`nowHighlight.${day}`)}
          />
          {(cfg.agendaDraft[day] || []).map((it, i) => (
            <Grid key={it.id || i} templateColumns={{ base: '110px 1fr', md: '120px 1fr 180px auto' }} gap={2} alignItems="end" border="1px solid" borderColor="brand.line" borderRadius="10px" p={2.5} mb={2} bg="white">
              <FormControl>
                <FormLabel htmlFor={`ag-${day}-t${i}`}>Time</FormLabel>
                <Input id={`ag-${day}-t${i}`} type="time" value={value(`agendaDraft.${day}.${i}.time`)} onChange={change(`agendaDraft.${day}.${i}.time`)} />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor={`ag-${day}-n${i}`}>Title</FormLabel>
                <Input id={`ag-${day}-n${i}`} type="text" maxLength={100} value={value(`agendaDraft.${day}.${i}.title`)} onChange={change(`agendaDraft.${day}.${i}.title`)} />
              </FormControl>
              <FormControl gridColumn={{ base: '1 / -1', md: 'auto' }}>
                <FormLabel htmlFor={`ag-${day}-c${i}`}>Category</FormLabel>
                <Select id={`ag-${day}-c${i}`} value={it.cat} onChange={change(`agendaDraft.${day}.${i}.cat`)} bg="white">
                  {CATEGORIES.map((k) => <option key={k} value={k}>{k}</option>)}
                </Select>
              </FormControl>
              <IconButton aria-label={`Delete ${it.title}`} icon={<LuTrash2 />} onClick={() => remove(day, i, it.title)} />
            </Grid>
          ))}
          <Button onClick={() => { setCfg((c) => c.agendaDraft[day].push({ id: uid('ag'), time: '17:00', title: 'New activity', cat: 'Plenary' })); toast('Activity added to draft'); }}>+ Add activity</Button>
        </RememberAccordion>
      ))}
      <Flex gap={2} wrap="wrap" mt={3}>
        <Button variant="primary" onClick={() => {
          const bad = [...cfg.agendaDraft.day1, ...cfg.agendaDraft.day2].filter((it) => !it.title.trim() || toMin(it.time) == null);
          if (bad.length) { toast(`${plural(bad.length, 'activity')} need a time and a title before publishing.`); return; }
          const ts = Date.now();
          setCfg((c) => {
            c.agendaDraft.day1 = sortAgenda(c.agendaDraft.day1);
            c.agendaDraft.day2 = sortAgenda(c.agendaDraft.day2);
            c.agenda = JSON.parse(JSON.stringify(c.agendaDraft));
            c.agendaPublishedAt = ts;
          });
          updateUser((u) => { u.dismissAgenda = ts; });
          toast('Agenda published – everyone sees an "Agenda updated" banner');
        }}
        >
          📣 Publish & notify
        </Button>
        <Button onClick={() => { setCfg((c) => { c.agendaDraft.day1 = sortAgenda(c.agendaDraft.day1); c.agendaDraft.day2 = sortAgenda(c.agendaDraft.day2); }); toast('Draft sorted by time'); }}>Sort by time</Button>
        <Button variant="danger" onClick={async () => {
          const ok = await confirm('All unpublished agenda edits will be lost.', { title: 'Discard draft changes?', ok: 'Discard', danger: true });
          if (!ok) return;
          setCfg((c) => { c.agendaDraft = JSON.parse(JSON.stringify(c.agenda)); });
          toast('Draft reset to the published agenda');
        }}
        >
          Discard draft changes
        </Button>
      </Flex>
    </Pane>
  );
}

function PinRow({ name, pin, show, index }) {
  const { setPin, confirm, toast } = useApp();
  const [value, setValue] = useState('');
  function submit(e) {
    e.preventDefault();
    if (!isPin(value.trim())) { toast('A PIN must be exactly 4 digits.'); return; }
    setPin(name, value.trim());
    setValue('');
    toast(`PIN updated for ${name}`);
  }
  return (
    <Grid templateColumns={{ base: '1fr', lg: '1.4fr 90px 2fr' }} gap={2} alignItems="center" py={2.5} borderBottom="1px solid" borderColor="brand.line" _last={{ borderBottom: 0 }}>
      <Box>
        <Text fontWeight="700">{name}</Text>
        <Text fontSize="sm" fontWeight="600" color={pin ? 'brand.greenD' : '#8a5a00'}>{pin ? 'PIN set' : 'First-time user – no PIN yet'}</Text>
      </Box>
      <Text fontFamily="mono" fontSize="lg" fontWeight="700" letterSpacing="0.15em" aria-label={`PIN for ${name}`}>{pin ? (show ? pin : '••••') : '—'}</Text>
      <Flex as="form" onSubmit={submit} gap={2} wrap="wrap" align="center" justify={{ lg: 'flex-end' }}>
        <VisuallyHidden as="label" htmlFor={`np-${index}`}>New PIN for {name}</VisuallyHidden>
        <Input id={`np-${index}`} value={value} onChange={(e) => setValue(e.target.value)} inputMode="numeric" maxLength={4} autoComplete="off" placeholder="0000" maxW="130px" letterSpacing="0.3em" />
        <Button size="sm" type="submit">{pin ? 'Update' : 'Set'} PIN</Button>
        {pin ? (
          <Button size="sm" type="button" variant="danger" onClick={async () => {
            const ok = await confirm(`${name} will be treated as a first-time user and asked to create a new PIN at next sign-in.`, { title: 'Reset this PIN?', ok: 'Reset PIN', danger: true });
            if (!ok) return;
            setPin(name, null);
            toast(`PIN reset for ${name}`);
          }}
          >
            Reset
          </Button>
        ) : null}
      </Flex>
    </Grid>
  );
}

export function ParticipantsPane() {
  const { cfg, ui, patchUi, setCfg, toast } = useApp();
  const signature = cfg.participants.join('\n');
  const [text, setText] = useState(signature);
  const prev = useRef(signature);
  const [pin, setPinValue] = useState('');
  const [pin2, setPin2] = useState('');
  if (prev.current !== signature) {
    prev.current = signature;
    setText(signature);
  }

  function saveAdmin(e) {
    e.preventDefault();
    const a = pin.trim();
    const b = pin2.trim();
    if (!isPin(a)) { toast('The Admin PIN must be exactly 4 digits.'); return; }
    if (a !== b) { toast("The two PINs don't match."); setPin2(''); return; }
    setCfg((c) => { c.adminPin = a; });
    setPinValue('');
    setPin2('');
    toast('Admin PIN updated');
  }

  function saveList() {
    const seen = new Set();
    const list = text.split('\n').map((s) => s.trim().replace(/\s+/g, ' ')).filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
    if (!list.length) { toast('The list cannot be empty.'); return; }
    const pruned = cfg.groups.reduce((n, g) => n + g.members.filter((m) => !list.includes(m)).length, 0);
    setCfg((c) => {
      c.participants = list;
      Object.keys(c.pins || {}).forEach((n) => { if (!list.includes(n)) delete c.pins[n]; });
      c.groups.forEach((g) => {
        const before = g.members.length;
        g.members = g.members.filter((m) => list.includes(m));
        if (before !== g.members.length) c.groupsDirty = true;
      });
    });
    toast(`Saved ${list.length} participants${pruned ? ` · ${pruned} removed from groups` : ''}`);
  }

  return (
    <Pane slug="participants" accordion help="Participants pick their name at sign-in. First-timers create a PIN; returning users enter it. Only Admin can view or change PINs. “Reset” makes the person a first-time user again.">
      <Panel>
        <Heading as="h3" size="sm" mb={2}>Admin account</Heading>
        <Text fontSize="sm" color="brand.muted" mb={3}>Current Admin PIN: <Text as="b" fontFamily="mono" letterSpacing="0.15em" color="brand.ink">{ui.showPins ? (cfg.adminPin || '1234') : '••••'}</Text></Text>
        <Flex as="form" onSubmit={saveAdmin} gap={3} wrap="wrap" align="flex-end">
          <FormControl maxW="180px" mb={0}>
            <FormLabel htmlFor="ap1">New Admin PIN</FormLabel>
            <Input id="ap1" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPinValue(e.target.value)} letterSpacing="0.4em" />
          </FormControl>
          <FormControl maxW="180px" mb={0}>
            <FormLabel htmlFor="ap2">Confirm</FormLabel>
            <Input id="ap2" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin2} onChange={(e) => setPin2(e.target.value)} letterSpacing="0.4em" />
          </FormControl>
          <Button type="submit" variant="primary">Update Admin PIN</Button>
        </Flex>
      </Panel>
      <Panel mt={3.5}>
        <SwitchRow id="show-pins" label="Show PINs on screen" hint="Turn off before projecting this page" isChecked={ui.showPins} onChange={(e) => patchUi({ showPins: e.target.checked })} />
        <Heading as="h3" size="sm" mt={3} mb={1}>User PINs ({cfg.participants.length})</Heading>
        {cfg.participants.map((p, i) => <PinRow key={p} name={p} pin={(cfg.pins || {})[p]} show={ui.showPins} index={i} />)}
      </Panel>
      <RememberAccordion id="plist" title="Edit participant list">
        <FormControl>
          <FormLabel htmlFor="plist-edit">Participants – one name per line</FormLabel>
          <Textarea id="plist-edit" rows={12} value={text} onChange={(e) => setText(e.target.value)} />
          <Hint>Format "Firstname L.". Feeds the sign-in list, group assignment and owner dropdowns. Removing or renaming someone deletes their PIN.</Hint>
        </FormControl>
        <Button variant="primary" mt={3} onClick={saveList}>Save participant list</Button>
      </RememberAccordion>
    </Pane>
  );
}

function ListEditor({ path, items, label, what, prefix }) {
  const { setCfg, confirm, toast } = useApp();
  const { value, change } = useBind();
  async function remove(i) {
    const ok = await confirm('This cannot be undone.', { title: `Delete this ${what}?`, ok: 'Delete', danger: true });
    if (!ok) return;
    setCfg((c) => getPath(c, path).splice(i, 1));
    toast(`${what[0].toUpperCase() + what.slice(1)} deleted`);
  }
  return (
    <>
      {items.map((x, i) => (
        <Grid key={x.id || i} templateColumns="1fr auto" gap={2} alignItems="end" mb={2}>
          <FormControl mb={0}>
            <FormLabel htmlFor={`${path.replace(/\./g, '-')}-${i}`}>{label} {i + 1}</FormLabel>
            <Input id={`${path.replace(/\./g, '-')}-${i}`} maxLength={140} value={value(`${path}.${i}.text`)} onChange={change(`${path}.${i}.text`)} />
          </FormControl>
          <IconButton aria-label={`Delete ${what} ${i + 1}`} icon={<LuTrash2 />} onClick={() => remove(i)} />
        </Grid>
      ))}
      <Button onClick={() => { setCfg((c) => getPath(c, path).push({ id: uid(prefix), text: 'New item – edit me' })); toast('Added'); }}>+ Add {what}</Button>
    </>
  );
}

export function ContentPane() {
  const { cfg, setCfg, confirm, toast, rememberOpen } = useApp();
  const { value, change } = useBind();

  async function removeAt(path, index, what) {
    const ok = await confirm('This cannot be undone.', { title: `Delete this ${what}?`, ok: 'Delete', danger: true });
    if (!ok) return;
    setCfg((c) => getPath(c, path).splice(index, 1));
    toast(`${what[0].toUpperCase() + what.slice(1)} deleted`);
  }

  return (
    <Pane slug="content" accordion help="Breakout 1 patterns are fixed for participants – only Admin can change them. Breakout 2 themes show their R/A/G status and briefing note at the top of each group form.">
      <Heading as="h3" size="sm" mb={2}>Breakout 1 – Patterns, cases & root causes</Heading>
      <RememberAccordion id="b1-pat" title={`Recurring patterns (${cfg.b1.patterns.length})`}>
        <ListEditor path="b1.patterns" items={cfg.b1.patterns} label="Pattern" what="pattern" prefix="p" />
      </RememberAccordion>
      <RememberAccordion id="b1-cases" title={`Case studies (${cfg.b1.cases.length})`}>
        {cfg.b1.cases.map((cs, i) => (
          <RememberAccordion key={cs.id} id={`case-${cs.id}`} title={cs.name || 'Untitled case'}>
            <FormControl>
              <FormLabel htmlFor={`cs-${i}-n`}>Name</FormLabel>
              <Input id={`cs-${i}-n`} maxLength={80} value={value(`b1.cases.${i}.name`)} onChange={change(`b1.cases.${i}.name`)} />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor={`cs-${i}-s`}>Short summary</FormLabel>
              <Textarea id={`cs-${i}-s`} rows={2} maxLength={300} value={value(`b1.cases.${i}.summary`)} onChange={change(`b1.cases.${i}.summary`)} />
            </FormControl>
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={3}>
              <FormControl>
                <FormLabel htmlFor={`cs-${i}-c`}>Committed</FormLabel>
                <Input id={`cs-${i}-c`} maxLength={80} value={value(`b1.cases.${i}.committed`)} onChange={change(`b1.cases.${i}.committed`)} />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor={`cs-${i}-st`}>Current status</FormLabel>
                <Input id={`cs-${i}-st`} maxLength={80} value={value(`b1.cases.${i}.status`)} onChange={change(`b1.cases.${i}.status`)} />
              </FormControl>
            </Grid>
            <Button variant="danger" onClick={() => removeAt('b1.cases', i, 'case study')}>Delete case</Button>
          </RememberAccordion>
        ))}
        <Button onClick={() => {
          const id = uid('c');
          setCfg((c) => c.b1.cases.push({ id, name: 'New case', summary: '', committed: '', status: '' }));
          rememberOpen([`case-${id}`, 'b1-cases']);
          toast('Case study added');
        }}
        >
          + Add case study
        </Button>
      </RememberAccordion>
      <RememberAccordion id="b1-causes" title={`Root-cause options (${cfg.b1.causes.length})`}>
        <ListEditor path="b1.causes" items={cfg.b1.causes} label="Root cause" what="root cause" prefix="rc" />
      </RememberAccordion>
      <Heading as="h3" size="sm" mt={5} mb={2}>Breakout 2 – Theme sets & readiness briefing</Heading>
      {cfg.themeSets.map((set, si) => (
        <RememberAccordion key={set.id} id={`set-${set.id}`} title={`${set.name} (${set.themes.length} themes)`}>
          <FormControl>
            <FormLabel htmlFor={`set-${si}-n`}>Theme set name</FormLabel>
            <Input id={`set-${si}-n`} maxLength={60} value={value(`themeSets.${si}.name`)} onChange={change(`themeSets.${si}.name`)} />
          </FormControl>
          {set.themes.map((t, ti) => (
            <Box key={t.id} border="1px solid" borderColor="brand.line" borderRadius="12px" p={3} mb={3} bg="white">
              <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={3}>
                <FormControl>
                  <FormLabel htmlFor={`th-${si}-${ti}-n`}>Theme name</FormLabel>
                  <Input id={`th-${si}-${ti}-n`} maxLength={60} value={value(`themeSets.${si}.themes.${ti}.name`)} onChange={change(`themeSets.${si}.themes.${ti}.name`)} />
                </FormControl>
                <FormControl>
                  <FormLabel htmlFor={`th-${si}-${ti}-r`}>Readiness status (R/A/G)</FormLabel>
                  <RagSelect id={`th-${si}-${ti}-r`} path={`themeSets.${si}.themes.${ti}.rag`} />
                </FormControl>
              </Grid>
              <FormControl>
                <FormLabel htmlFor={`th-${si}-${ti}-b`}>Briefing note</FormLabel>
                <Textarea id={`th-${si}-${ti}-b`} rows={2} maxLength={300} value={value(`themeSets.${si}.themes.${ti}.note`)} onChange={change(`themeSets.${si}.themes.${ti}.note`)} />
              </FormControl>
              <Button size="sm" variant="danger" onClick={() => removeAt(`themeSets.${si}.themes`, ti, 'theme')}>Delete theme</Button>
            </Box>
          ))}
          <Flex gap={2} wrap="wrap">
            <Button onClick={() => { setCfg((c) => c.themeSets[si].themes.push({ id: uid('t'), name: 'New theme', rag: 'A', note: '' })); toast('Theme added'); }}>+ Add theme</Button>
            <Button variant="danger" onClick={() => removeAt('themeSets', si, 'theme set')}>Delete theme set</Button>
          </Flex>
        </RememberAccordion>
      ))}
      <Button onClick={() => {
        const id = uid('ts');
        setCfg((c) => c.themeSets.push({ id, name: 'New theme set', themes: [] }));
        rememberOpen([`set-${id}`]);
        toast('Theme set added');
      }}
      >
        + Add theme set
      </Button>
    </Pane>
  );
}

export function GroupsPane() {
  const { cfg, setCfg, confirm, toast } = useApp();
  const { value, change } = useBind();
  const assigned = new Set();
  cfg.groups.forEach((g) => g.members.forEach((m) => assigned.add(m)));
  const unassigned = cfg.participants.filter((p) => !assigned.has(p));

  function toggleMember(group, name, checked) {
    const others = cfg.groups.some((o) => o.id !== group.id && o.members.includes(name));
    if (checked) {
      if (others) { toast(`${name} is already in another group.`); return; }
      if (group.members.length >= MAX_MEMBERS) { toast(`${group.name} is full (${MAX_MEMBERS} max).`); return; }
    }
    setCfg((c) => {
      const g = c.groups.find((x) => x.id === group.id);
      if (!g) return;
      if (checked) g.members.push(name);
      else g.members = g.members.filter((m) => m !== name);
      if (c.groupsPublishedAt) c.groupsDirty = true;
    });
  }

  return (
    <Pane slug="groups" help="Pick members per group (no one in two groups), then publish to notify everyone.">
      {cfg.groups.map((g, gi) => {
        const others = new Set();
        cfg.groups.forEach((o) => { if (o.id !== g.id) o.members.forEach((m) => others.add(m)); });
        return (
          <Box key={g.id} border="1px solid" borderColor="brand.line" borderRadius="12px" p={3} mb={3} bg="white">
            <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={3}>
              <FormControl>
                <FormLabel htmlFor={`g-${gi}-n`}>Group name</FormLabel>
                <Input id={`g-${gi}-n`} maxLength={40} value={value(`groups.${gi}.name`)} onChange={change(`groups.${gi}.name`, { dirty: true })} />
              </FormControl>
              <FormControl>
                <FormLabel htmlFor={`g-${gi}-s`}>Theme set</FormLabel>
                <Select id={`g-${gi}-s`} value={g.setId} onChange={change(`groups.${gi}.setId`, { dirty: true })} bg="white">
                  {cfg.themeSets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </Select>
              </FormControl>
            </Grid>
            <Box as="fieldset" border="0" p={0} mt={2}>
              <Text as="legend" fontWeight="700" mb={2}>Members ({g.members.length}/{MAX_MEMBERS})</Text>
              <Flex wrap="wrap" gap={2}>
                {cfg.participants.map((p, pi) => {
                  const inG = g.members.includes(p);
                  const dis = !inG && (others.has(p) || g.members.length >= MAX_MEMBERS);
                  return (
                    <Box as="label" key={p} position="relative" cursor={dis ? 'not-allowed' : 'pointer'} opacity={dis ? 0.45 : 1} borderRadius="full" _focusWithin={{ outline: '3px solid', outlineColor: 'brand.blue', outlineOffset: '2px' }}>
                      <input id={`gm-${gi}-${pi}`} type="checkbox" checked={inG} disabled={dis} onChange={(e) => toggleMember(g, p, e.target.checked)} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
                      <Flex as="span" align="center" minH="48px" px={4} borderRadius="full" border="1.5px solid" borderColor={inG ? 'brand.green' : '#AEB8C3'} bg={inG ? 'brand.green' : 'white'} color={inG ? 'white' : 'brand.ink'} fontWeight="500">{inG ? '✓ ' : ''}{p}</Flex>
                    </Box>
                  );
                })}
              </Flex>
              <Hint>Greyed names are already in another group or the group is full.</Hint>
            </Box>
            <Button size="sm" variant="danger" mt={3} onClick={async () => {
              const ok = await confirm('Its members become unassigned. Posts already made are kept.', { title: `Delete ${g.name}?`, ok: 'Delete group', danger: true });
              if (!ok) return;
              setCfg((c) => { c.groups.splice(gi, 1); c.groupsDirty = true; });
              toast('Group deleted');
            }}
            >
              Delete {g.name}
            </Button>
          </Box>
        );
      })}
      <Flex gap={3} align="center" wrap="wrap">
        <Button isDisabled={cfg.groups.length >= MAX_GROUPS} onClick={() => {
          if (cfg.groups.length >= MAX_GROUPS) { toast(`Maximum of ${MAX_GROUPS} groups reached.`); return; }
          const letter = 'ABCDEFGH'.split('').find((l) => !cfg.groups.some((g) => g.name === `Group ${l}`)) || '?';
          setCfg((c) => {
            c.groups.push({ id: uid('g'), name: `Group ${letter}`, setId: (c.themeSets[0] || {}).id || '', members: [] });
            c.groupsDirty = true;
          });
          toast(`Group ${letter} added`);
        }}
        >
          + Add group
        </Button>
        <Text fontSize="sm" color="brand.muted">Max {MAX_GROUPS} groups, {MAX_MEMBERS} members each.</Text>
      </Flex>
      <Heading as="h3" size="sm" mt={4} mb={2}>Unassigned ({unassigned.length})</Heading>
      <Flex wrap="wrap" gap={1}>
        {unassigned.length ? unassigned.map((u) => (
          <Box as="span" key={u} bg="brand.amberL" border="1px solid" borderColor="#d7a000" borderRadius="full" px={2.5} py="3px" m="3px" fontSize="sm">{u}</Box>
        )) : <Text color="brand.muted">Everyone is assigned.</Text>}
      </Flex>
      <Button variant="primary" mt={4} onClick={async () => {
        if (!cfg.groups.length) { toast('Create at least one group first.'); return; }
        const empty = cfg.groups.filter((g) => !g.members.length);
        if (empty.length) {
          const ok = await confirm(`${joinList(empty.map((g) => g.name))} ${empty.length === 1 ? 'has' : 'have'} no members.`, { title: 'Publish anyway?', ok: 'Publish' });
          if (!ok) return;
        }
        const count = cfg.groups.reduce((n, g) => n + g.members.length, 0);
        setCfg((c) => { c.groupsPublishedAt = Date.now(); c.groupsDirty = false; });
        toast(`Groups published – ${count} participants notified`);
      }}
      >
        📣 Publish groups & notify
      </Button>
    </Pane>
  );
}

export function RoomsPane() {
  const { cfg, setCfg, confirm, toast, rememberOpen } = useApp();
  const { value, change } = useBind();
  return (
    <Pane slug="rooms" accordion help="One room per challenge area on the readiness register.">
      {cfg.rooms.map((r, i) => (
        <RememberAccordion key={r.id} id={`room-${r.id}`} title={`${r.name}${r.open ? ' · open' : ''}`}>
          <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={3}>
            <FormControl>
              <FormLabel htmlFor={`rm-${i}-n`}>Room name</FormLabel>
              <Input id={`rm-${i}-n`} maxLength={60} value={value(`rooms.${i}.name`)} onChange={change(`rooms.${i}.name`)} />
            </FormControl>
            <FormControl>
              <FormLabel htmlFor={`rm-${i}-p`}>Presenter</FormLabel>
              <PersonSelect id={`rm-${i}-p`} people={cfg.participants} emptyLabel="Choose presenter…" value={value(`rooms.${i}.presenter`)} onChange={change(`rooms.${i}.presenter`)} />
            </FormControl>
          </Grid>
          <FormControl>
            <FormLabel htmlFor={`rm-${i}-r`}>Status (R/A/G)</FormLabel>
            <RagSelect id={`rm-${i}-r`} path={`rooms.${i}.rag`} />
          </FormControl>
          <FormControl>
            <FormLabel htmlFor={`rm-${i}-s`}>Readiness summary</FormLabel>
            <Textarea id={`rm-${i}-s`} rows={2} maxLength={300} value={value(`rooms.${i}.summary`)} onChange={change(`rooms.${i}.summary`)} />
          </FormControl>
          <SwitchRow id={`rm-${i}-o`} label="Room open for notes" isChecked={!!r.open} onChange={change(`rooms.${i}.open`, { toastRoom: r.name })} />
          <Button variant="danger" mt={3} onClick={async () => {
            const ok = await confirm('This cannot be undone.', { title: 'Delete this room?', ok: 'Delete', danger: true });
            if (!ok) return;
            setCfg((c) => c.rooms.splice(i, 1));
            toast('Room deleted');
          }}
          >
            Delete room
          </Button>
        </RememberAccordion>
      ))}
      <Button onClick={() => {
        const id = uid('r');
        setCfg((c) => c.rooms.push({ id, name: 'New room', presenter: '', rag: 'A', summary: '', open: false }));
        rememberOpen([`room-${id}`]);
        toast('Room added');
      }}
      >
        + Add room
      </Button>
    </Pane>
  );
}

export function DataPane() {
  const { cfg, data, confirm, resetDemo, toast } = useApp();
  const acts = allActions(cfg, data.b2);
  function exp(what) {
    const result = runExport(what, cfg, data);
    toast(`Exported ${result.count} rows to ${result.name}.csv`);
  }
  return (
    <Pane slug="data" help="Download submissions for Excel, or reset the demo.">
      <KpiGrid items={[
        { value: data.b1.length, label: 'Breakout 1 responses' },
        { value: data.b2.length, label: 'Breakout 2 posts' },
        { value: acts.length, label: 'Breakout 2 actions' },
        { value: data.postcards.length, label: 'Postcards' },
        { value: data.notes.length, label: 'Day 2 notes' },
      ]}
      />
      <Heading as="h3" size="sm" mt={2} mb={2}>Export to Excel (UTF-8 CSV)</Heading>
      <Flex gap={2} wrap="wrap">
        <Button onClick={() => exp('b1')}>⬇ Breakout 1 responses</Button>
        <Button onClick={() => exp('b2')}>⬇ Breakout 2 posts</Button>
        <Button onClick={() => exp('actions')}>⬇ Breakout 2 actions</Button>
        <Button onClick={() => exp('postcards')}>⬇ Postcards</Button>
        <Button onClick={() => exp('notes')}>⬇ Day 2 posts</Button>
      </Flex>
      <Heading as="h3" size="sm" mt={5} mb={2}>Danger zone</Heading>
      <Button variant="dangerSolid" onClick={async () => {
        const ok = await confirm('All content, submissions and PINs will be replaced with the demo set. The Admin PIN returns to 1234. This cannot be undone.', { title: 'Reset to demo data?', ok: 'Reset everything', danger: true });
        if (!ok) return;
        resetDemo();
        toast('Demo data restored');
      }}
      >
        Reset to demo data
      </Button>
      <Hint>Replaces all content, submissions and PINs with the demo set (Admin PIN returns to 1234). Cannot be undone.</Hint>
    </Pane>
  );
}
