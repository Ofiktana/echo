import { useEffect, useState } from 'react';
import {
  Box, Button, Flex, Grid, Heading, IconButton, Input, Select, Text, Textarea,
} from '@chakra-ui/react';
import { LuTrash2 } from 'react-icons/lu';
import { RAG } from '../data/constants';
import { useApp } from '../context/AppContext';
import { blankB2, clone, fmtDate, fmtTs, groupById, joinList, ragSym, sameName, themeSetOf, uid } from '../utils/helpers';
import { ErrBox, LockedCard, Muted, PageTitle, Panel, PersonSelect, PreviewNote, RagPill, SectionTabs, useErrorScroll } from './ui';

export function B2Post({ post, editable }) {
  const { me, patchUi } = useApp();
  const mine = sameName(post.author, me);
  return (
    <Box as="article" border="1px solid" borderColor="brand.line" borderRadius="12px" p={3} bg="white" mt={2.5}>
      <Text fontSize="sm" color="brand.muted" mb={1.5}>
        <Text as="b" color="brand.ink">{post.author}</Text> · {fmtTs(post.ts)}{post.edited ? ' · edited' : ''}
      </Text>
      {post.q1 ? <Bit label="Undermined delivery in 2026" value={post.q1} /> : null}
      {post.q2 ? <Bit label="Changed so far" value={post.q2} /> : null}
      {post.q3 ? <Bit label="Remains exposed" value={post.q3} /> : null}
      {(post.actions || []).length ? (
        <Box as="table" w="full" mt={2} fontSize="sm" sx={{ 'th, td': { textAlign: 'left', py: 1.5, px: 2, borderBottom: '1px solid #D5DBE2', verticalAlign: 'top' } }}>
          <caption style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Actions</caption>
          <thead><tr><th>Leadership action</th><th>Owner</th><th>Due</th></tr></thead>
          <tbody>
            {post.actions.map((a, i) => (
              <tr key={`${a.text}-${i}`}><td>{a.text}</td><td>{a.owner}</td><td>{fmtDate(a.due)}</td></tr>
            ))}
          </tbody>
        </Box>
      ) : null}
      {editable && mine ? (
        <Button size="sm" mt={2} onClick={() => {
          patchUi((u) => ({
            ...u,
            b2Forms: {
              ...u.b2Forms,
              [post.themeId]: { q1: post.q1, q2: post.q2, q3: post.q3, actions: clone(post.actions || []), editId: post.id },
            },
          }));
          setTimeout(() => {
            const t = document.getElementById(`b2-${post.themeId}-q1`);
            if (t) { t.focus(); t.scrollIntoView({ block: 'center' }); }
          }, 30);
        }}
        >
          Edit my post
        </Button>
      ) : null}
    </Box>
  );
}

function Bit({ label, value }) {
  return (
    <Box mt={1.5}>
      <Text fontSize="sm" fontWeight="700" color="brand.muted">{label}</Text>
      <Text whiteSpace="pre-wrap">{value}</Text>
    </Box>
  );
}

function ThemeForm({ group, theme }) {
  const { cfg, data, ui, patchUi, me, addItem, updateItem, toast } = useApp();
  const form = ui.b2Forms[theme.id] || blankB2();
  const [errors, setErrors] = useState([]);
  const setErrNode = useErrorScroll(errors);
  const [focusId, setFocusId] = useState(null);
  const posts = data.b2.filter((p) => p.groupId === group.id && p.themeId === theme.id).slice().sort((a, b) => b.ts - a.ts);

  useEffect(() => {
    if (!focusId) return undefined;
    document.getElementById(focusId)?.focus();
    setFocusId(null);
    return undefined;
  }, [focusId]);

  function write(next) {
    patchUi((u) => ({ ...u, b2Forms: { ...u.b2Forms, [theme.id]: next } }));
  }

  function setField(key, value) {
    write({ ...form, [key]: value });
  }

  function setAction(i, key, value) {
    const actions = form.actions.map((a, idx) => (idx === i ? { ...a, [key]: value } : a));
    write({ ...form, actions });
  }

  function addAction() {
    const actions = [...form.actions, { text: '', owner: '', due: '' }];
    write({ ...form, actions });
    setFocusId(`b2-${theme.id}-a${actions.length - 1}`);
  }

  function delAction(i) {
    write({ ...form, actions: form.actions.filter((_, idx) => idx !== i) });
    toast('Action removed');
  }

  function cancel() {
    patchUi((u) => {
      const b2Forms = { ...u.b2Forms };
      delete b2Forms[theme.id];
      return { ...u, b2Forms };
    });
    setErrors([]);
  }

  function submit(e) {
    e.preventDefault();
    const errs = [];
    const acts = form.actions.filter((a) => a.text.trim() || a.owner || a.due);
    acts.forEach((a, i) => {
      const miss = [];
      if (!a.text.trim()) miss.push('action text');
      if (!a.owner) miss.push('an owner');
      if (!a.due) miss.push('a due date');
      if (miss.length) errs.push(`Action ${i + 1} needs ${joinList(miss)}.`);
    });
    if (!form.q1.trim() && !form.q2.trim() && !form.q3.trim() && !acts.length) errs.push('Add at least one answer or one action before posting.');
    if (errs.length) { setErrors(errs); return; }
    const payload = {
      q1: form.q1.trim(),
      q2: form.q2.trim(),
      q3: form.q3.trim(),
      actions: acts.map((a) => ({ text: a.text.trim(), owner: a.owner, due: a.due })),
    };
    if (form.editId) {
      updateItem('b2', form.editId, { ...payload, edited: true });
      toast('Your post was updated');
    } else {
      addItem('b2', { id: uid('b2'), groupId: group.id, themeId: theme.id, author: me, ts: Date.now(), ...payload });
      toast('Posted to your group');
    }
    cancel();
  }

  return (
    <Panel as="section" aria-labelledby={`th-${theme.id}`} borderTop="6px solid" borderTopColor="brand.green">
      <Heading as="h2" id={`th-${theme.id}`} size="md" mb={3}>{theme.name}</Heading>
      <Flex gap={2.5} align="flex-start" bg="#F7F9FB" border="1px solid" borderColor="brand.line" borderRadius="10px" p={3} mb={3.5}>
        <RagPill rag={theme.rag} />
        <Box>
          <Text fontSize="sm" fontWeight="700">2027 readiness register</Text>
          <Text>{theme.note}</Text>
        </Box>
      </Flex>
      <form onSubmit={submit} noValidate>
        {form.editId ? <PreviewNote>✏️ Editing your post – save to update it.</PreviewNote> : null}
        <Question id={`b2-${theme.id}-q1`} label="1) What undermined delivery in 2026?" placeholder="Short, specific points" value={form.q1} onChange={(v) => setField('q1', v)} />
        <Question id={`b2-${theme.id}-q2`} label="2) What has changed so far?" placeholder="What is already different" value={form.q2} onChange={(v) => setField('q2', v)} />
        <Question id={`b2-${theme.id}-q3`} label="3) What remains exposed?" placeholder="Risks still open for 2027" value={form.q3} onChange={(v) => setField('q3', v)} />
        <Box as="fieldset" border="0" p={0} mb={3}>
          <Text as="legend" fontWeight="700">4) What must leadership resolve now to achieve the 2027 targets?</Text>
          <Text fontSize="sm" color="brand.muted" mb={2}>Every action needs an owner and a due date.</Text>
          {form.actions.map((a, i) => (
            <Grid key={i} templateColumns={{ base: '1fr', md: '2fr 1.2fr 1fr auto' }} gap={2} alignItems="end" border="1px solid" borderColor="brand.line" borderRadius="10px" p={2.5} mb={2.5} bg="#FAFBFC">
              <Box>
                <Text as="label" htmlFor={`b2-${theme.id}-a${i}`} fontWeight="600" fontSize="sm" display="block" mb={1}>Action {i + 1}</Text>
                <Input id={`b2-${theme.id}-a${i}`} maxLength={200} value={a.text} placeholder="What must be resolved" onChange={(e) => setAction(i, 'text', e.target.value)} />
              </Box>
              <Box>
                <Text as="label" htmlFor={`b2-${theme.id}-o${i}`} fontWeight="600" fontSize="sm" display="block" mb={1}>Owner</Text>
                <PersonSelect id={`b2-${theme.id}-o${i}`} people={cfg.participants} value={a.owner} onChange={(e) => setAction(i, 'owner', e.target.value)} />
              </Box>
              <Box>
                <Text as="label" htmlFor={`b2-${theme.id}-d${i}`} fontWeight="600" fontSize="sm" display="block" mb={1}>Due date</Text>
                <Input id={`b2-${theme.id}-d${i}`} type="date" value={a.due} onChange={(e) => setAction(i, 'due', e.target.value)} />
              </Box>
              <IconButton aria-label={`Remove action ${i + 1}`} icon={<LuTrash2 />} onClick={() => delAction(i)} />
            </Grid>
          ))}
          <Button type="button" onClick={addAction}>+ Add action</Button>
        </Box>
        <ErrBox messages={errors} innerRef={setErrNode} />
        <Flex gap={2} wrap="wrap">
          <Button type="submit" variant="primary">{form.editId ? 'Save changes' : 'Post to group'}</Button>
          {form.editId ? <Button type="button" onClick={cancel}>Cancel edit</Button> : null}
        </Flex>
      </form>
      <Heading as="h3" size="sm" mt={5} mb={1}>Group posts ({posts.length})</Heading>
      {posts.length ? posts.map((p) => <B2Post key={p.id} post={p} editable />) : <Text color="brand.muted">No posts yet – be the first.</Text>}
    </Panel>
  );
}

function Question({ id, label, placeholder, value, onChange }) {
  return (
    <Box mb={3.5}>
      <Text as="label" htmlFor={id} display="block" fontWeight="600" mb={1.5}>{label}</Text>
      <Textarea id={id} maxLength={500} rows={2} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Box>
  );
}

export default function Breakout2() {
  const { cfg, data, ui, patchUi, me, isAdmin } = useApp();
  const released = !!cfg.released.b2;
  if (!released && !isAdmin) {
    return <LockedCard title="Breakout 2 isn't open yet">Your facilitator will release this section when it's time. It will appear here automatically – no need to refresh.</LockedCard>;
  }

  let group = null;
  const head = (
    <>
      {!released && isAdmin ? <PreviewNote>🔒 Breakout 2 is locked for participants. You are previewing as Admin.</PreviewNote> : null}
      <PageTitle>Breakout 2 – 2027 Delivery Readiness</PageTitle>
      <Muted>Each member posts individually into the group form – no single scribe needed.</Muted>
    </>
  );

  if (isAdmin) {
    const previewId = cfg.groups.some((g) => g.id === ui.b2Preview) ? ui.b2Preview : (cfg.groups[0]?.id || '');
    group = groupById(cfg, previewId);
    return (
      <Box>
        {head}
        <Panel mb={3.5}>
          <Text as="label" htmlFor="b2-prev" display="block" fontWeight="600" mb={1.5}>Preview group (Admin)</Text>
          <Select id="b2-prev" value={previewId} onChange={(e) => patchUi({ b2Preview: e.target.value })}>
            {cfg.groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name} – {(themeSetOf(cfg, g.setId) || {}).name || 'no theme set'}</option>
            ))}
          </Select>
          {!cfg.groupsPublishedAt ? <Text fontSize="sm" color="brand.muted" mt={1}>Groups are not published yet – participants currently see "Groups not published yet".</Text> : null}
        </Panel>
        {!group ? <Panel>No groups created yet. Create them in Admin → Settings → Groups.</Panel> : <GroupBody group={group} cfg={cfg} data={data} />}
      </Box>
    );
  }

  if (!cfg.groupsPublishedAt) {
    return (
      <Box>
        {head}
        <Panel textAlign="center" py={10}>
          <Text fontSize="5xl" aria-hidden="true">⏳</Text>
          <Heading as="h2" size="md" mb={2}>Groups not published yet</Heading>
          <Text color="brand.muted">Your facilitator will publish the groups shortly. You'll get a banner telling you your group and themes.</Text>
        </Panel>
      </Box>
    );
  }

  group = cfg.groups.find((g) => g.members.some((m) => m.trim().toLowerCase() === me.trim().toLowerCase())) || null;
  if (!group) {
    return (
      <Box>
        {head}
        <Panel textAlign="center" py={10}>
          <Text fontSize="5xl" aria-hidden="true">🙋</Text>
          <Heading as="h2" size="md" mb={2}>You're not in a group yet</Heading>
          <Text color="brand.muted">Please check with the facilitator.</Text>
        </Panel>
      </Box>
    );
  }

  return (
    <Box>
      {head}
      <GroupBody group={group} cfg={cfg} data={data} />
    </Box>
  );
}

function GroupBody({ group, cfg, data }) {
  const set = themeSetOf(cfg, group.setId);
  return (
    <>
      <Panel mb={3.5}>
        <Heading as="h2" size="md" mb={2}>{group.name} · {set ? set.name : 'No theme set'}</Heading>
        <Flex wrap="wrap" gap={1.5} aria-label="Group members">
          {group.members.map((m) => (
            <Box as="span" key={m} bg="brand.blueL" color="brand.blue" borderRadius="full" px={2.5} py="3px" fontSize="sm" fontWeight="600">{m}</Box>
          ))}
        </Flex>
      </Panel>
      {set ? (
        <SectionTabs
          id={`b2-${group.id}`}
          label="Your themes"
          tabs={set.themes.map((t) => ({
            key: t.id,
            label: t.name,
            sym: ragSym(t.rag),
            rag: t.rag,
            count: data.b2.filter((p) => p.groupId === group.id && p.themeId === t.id).length,
            sr: RAG[t.rag] || '',
            panel: <ThemeForm group={group} theme={t} />,
          }))}
        />
      ) : null}
    </>
  );
}
