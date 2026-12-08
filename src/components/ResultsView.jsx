import { useLocation } from 'react-router-dom';
import { Box, Flex, Grid, Heading, Text } from '@chakra-ui/react';
import { LuProjector } from 'react-icons/lu';
import { Button } from '@chakra-ui/react';
import { CLOUD_COLORS, DAY1_SUBS, NOTE_TYPES, RAG } from '../data/constants';
import { useApp } from '../context/AppContext';
import { fmtDate, fmtTs, ragSym, themeSetOf } from '../utils/helpers';
import { allActions, b1Stats, wordFreq } from '../utils/stats';
import { B2Post } from './Breakout2';
import {
  Bars, DataTable, Donut, KpiGrid, NoteWall, Panel, PlaceholderCard, Postcard, RagPill, SectionTabs, SubNav,
} from './ui';

export function resultsMeta(pathname) {
  const day = pathname.startsWith('/admin/results/day2') ? 'day2' : 'day1';
  const parts = pathname.split('/').filter(Boolean);
  const rawSub = parts[3];
  const sub = DAY1_SUBS.some((s) => s.slug === rawSub) ? rawSub : 'breakout1';
  const subLabel = (DAY1_SUBS.find((s) => s.slug === sub) || {}).label || '';
  const title = day === 'day2' ? 'Results / Day 2' : `Results / Day 1 / ${subLabel}`;
  return { day, sub, title };
}

export function ResultsBody() {
  const { pathname } = useLocation();
  const meta = resultsMeta(pathname);
  if (meta.day === 'day2') return <ResultsDay2 />;
  if (meta.sub === 'breakout2') return <ResultsB2 />;
  if (meta.sub === 'postcards') return <PostcardWall />;
  return <ResultsB1 />;
}

export function ResultsChrome() {
  const { pathname } = useLocation();
  const { patchUi } = useApp();
  const meta = resultsMeta(pathname);
  return (
    <Box>
      <SubNav
        label="Results by day"
        items={[
          { to: '/admin/results/day1/breakout1', label: 'Day 1', current: meta.day === 'day1' },
          { to: '/admin/results/day2', label: 'Day 2', current: meta.day === 'day2' },
        ]}
      />
      {meta.day === 'day1' ? (
        <SubNav
          label="Day 1 results"
          items={DAY1_SUBS.map((s) => ({
            to: `/admin/results/day1/${s.slug}`,
            label: s.label,
            current: meta.sub === s.slug,
          }))}
        />
      ) : null}
      <Flex justify="space-between" align="center" gap={3} wrap="wrap" mb={3}>
        <Heading as="h2" size="md">{meta.title}</Heading>
        <Button variant="blue" leftIcon={<LuProjector />} onClick={() => patchUi({ projector: 'results' })}>Projector view</Button>
      </Flex>
      <ResultsBody />
    </Box>
  );
}

function PostcardWall() {
  const { data } = useApp();
  const cards = data.postcards.slice().sort((a, b) => b.ts - a.ts);
  if (!cards.length) return <Text color="brand.muted">No postcards yet.</Text>;
  return (
    <Grid templateColumns="repeat(auto-fill, minmax(260px, 1fr))" gap={3.5}>
      {cards.map((card) => <Postcard key={card.id} card={card} />)}
    </Grid>
  );
}

function ResultsB1() {
  const { cfg, data } = useApp();
  const { patterns, cases, causes } = cfg.b1;
  const stats = b1Stats(cfg, data.b1);
  const comments = [];
  data.b1.forEach((r) => Object.values(r.answers).forEach((a) => { if (a.comment) comments.push(a.comment); }));
  const wf = wordFreq(comments);
  const maxF = wf.length ? wf[0][1] : 1;
  const rows = [];
  data.b1.slice().sort((a, b) => b.ts - a.ts).forEach((r) => {
    cases.forEach((c) => {
      const a = r.answers[c.id];
      if (!a) return;
      const yes = patterns.filter((p) => a.patterns[p.id] === 'yes').length;
      rows.push({
        id: `${r.id}-${c.id}`,
        author: r.author,
        caseName: c.name,
        yes,
        yesLabel: `${yes} of ${patterns.length}`,
        causes: a.causes.map((id) => (causes.find((x) => x.id === id) || {}).text || id).join('; '),
        comment: a.comment || '',
        control: a.control || '',
        owner: a.owner || '',
        trigger: a.trigger || '',
      });
    });
  });
  const matrixRows = patterns.map((p) => ({
    id: p.id,
    text: p.text,
    pct: stats.matrix[p.id],
  }));

  return (
    <SectionTabs
      id="rb1"
      label="Breakout 1 results"
      tabs={[
        {
          key: 'overview',
          label: 'Overview',
          panel: (
            <Box>
              <KpiGrid items={[{ value: stats.n, label: 'responses' }, { value: cases.length, label: 'cases' }, { value: comments.length, label: 'comments' }]} />
              <PlaceholderCard lines={[
                stats.patternRank[0] ? `Most recurring pattern: "${stats.patternRank[0].label}" (${stats.patternRank[0].v}% yes on average).` : 'No responses yet.',
                stats.causeRank[0] ? `Most-selected root cause: ${stats.causeRank[0].label} (${stats.causeRank[0].v} selections).` : '',
              ]} />
              <Panel mb={4}>
                <Heading as="h2" size="md" mb={3}>Top recurring patterns (average % Yes across cases)</Heading>
                <Bars list={stats.patternRank} suffix="%" max={100} multi />
              </Panel>
              <Panel>
                <Heading as="h2" size="md" mb={3}>Most-selected root causes</Heading>
                <Bars list={stats.causeRank} multi />
              </Panel>
            </Box>
          ),
        },
        {
          key: 'matrix',
          label: 'Patterns × cases',
          panel: (
            <Panel>
              <Heading as="h2" size="md" mb={1}>Patterns × cases (% answering Yes)</Heading>
              <Text fontSize="sm" color="brand.muted" mb={3}>Click a case heading to rank patterns by that case. Use the search box to find a pattern.</Text>
              <DataTable
                id="b1m"
                caption="Percentage of Yes answers per pattern and case"
                minW="640px"
                rows={matrixRows}
                empty="No patterns yet."
                columns={[
                  { key: 'pattern', label: 'Pattern', get: (r) => r.text },
                  ...cases.map((c) => ({
                    key: c.id,
                    label: c.name,
                    type: 'num',
                    get: (r) => String(r.pct[c.id]),
                    sort: (r) => r.pct[c.id],
                    render: (r) => <Donut pct={r.pct[c.id]} />,
                  })),
                ]}
              />
            </Panel>
          ),
        },
        {
          key: 'responses',
          label: 'Responses',
          count: rows.length,
          panel: (
            <Panel>
              <Heading as="h2" size="md" mb={3}>Individual responses</Heading>
              <DataTable
                id="b1r"
                caption="Breakout 1 responses, sortable and filterable"
                minW="900px"
                rows={rows}
                empty="No responses yet."
                columns={[
                  { key: 'author', label: 'Participant', filter: true, get: (r) => r.author },
                  { key: 'case', label: 'Case', filter: true, get: (r) => r.caseName },
                  { key: 'yes', label: 'Patterns Yes', type: 'num', get: (r) => r.yesLabel, sort: (r) => r.yes },
                  { key: 'causes', label: 'Root causes', get: (r) => r.causes },
                  { key: 'comment', label: 'Comment', get: (r) => r.comment },
                  { key: 'control', label: '2027 control', get: (r) => r.control },
                  { key: 'owner', label: 'Owner', filter: true, get: (r) => r.owner },
                  { key: 'trigger', label: 'Early-warning trigger', get: (r) => r.trigger },
                ]}
              />
            </Panel>
          ),
        },
        {
          key: 'cloud',
          label: 'Word cloud',
          panel: (
            <Panel>
              <Heading as="h2" size="md" mb={3}>Word cloud from comments</Heading>
              {wf.length ? (
                <Flex wrap="wrap" gap="6px 14px" justify="center" align="center" py={3} aria-label="Most frequent words in comments">
                  {wf.map(([w, n], i) => (
                    <Text as="span" key={w} fontWeight="700" title={String(n)} fontSize={`${(0.85 + (1.6 * n) / maxF).toFixed(2)}rem`} color={CLOUD_COLORS[i % CLOUD_COLORS.length]} lineHeight="1.1">{w}</Text>
                  ))}
                </Flex>
              ) : <Text color="brand.muted">No comments yet.</Text>}
            </Panel>
          ),
        },
      ]}
    />
  );
}

function ResultsB2() {
  const { cfg, data } = useApp();
  const acts = allActions(cfg, data.b2).sort((a, b) => String(a.due || '').localeCompare(String(b.due || '')));
  const per = {};
  acts.forEach((a) => { per[a.owner] = (per[a.owner] || 0) + 1; });
  const perList = Object.entries(per).map(([label, v]) => ({ label, v })).sort((a, b) => b.v - a.v);
  const posts = data.b2;
  const groups = cfg.groups.filter((g) => themeSetOf(cfg, g.setId));
  const actionRows = acts.map((a, i) => ({ id: `${a.text}-${a.owner}-${i}`, ...a, dueLabel: fmtDate(a.due) }));

  return (
    <SectionTabs
      id="rb2"
      label="Breakout 2 results"
      tabs={[
        {
          key: 'overview',
          label: 'Overview',
          panel: (
            <Box>
              <KpiGrid items={[{ value: posts.length, label: 'posts' }, { value: acts.length, label: 'leadership actions' }, { value: groups.length, label: 'groups' }]} />
              <PlaceholderCard lines={[
                `${posts.length} posts and ${acts.length} leadership actions captured.`,
                perList[0] ? `Most actions owned by ${perList[0].label} (${perList[0].v}).` : 'No actions yet.',
              ]} />
              <Panel>
                <Heading as="h2" size="md" mb={3}>Actions per owner</Heading>
                <Bars list={perList} multi />
              </Panel>
            </Box>
          ),
        },
        {
          key: 'register',
          label: 'Action register',
          count: acts.length,
          panel: (
            <Panel>
              <Heading as="h2" size="md" mb={3}>Action register</Heading>
              <DataTable
                id="b2reg"
                caption="Leadership actions, sortable and filterable"
                minW="760px"
                rows={actionRows}
                empty="No actions yet."
                columns={[
                  { key: 'text', label: 'Action', get: (r) => r.text },
                  { key: 'owner', label: 'Owner', filter: true, get: (r) => r.owner },
                  { key: 'due', label: 'Due date', get: (r) => r.dueLabel, sort: (r) => r.due || '' },
                  { key: 'theme', label: 'Theme', filter: true, get: (r) => r.theme },
                  { key: 'group', label: 'Group', filter: true, get: (r) => r.group },
                  { key: 'by', label: 'Raised by', filter: true, get: (r) => r.by },
                ]}
              />
            </Panel>
          ),
        },
        {
          key: 'posts',
          label: 'Posts by group',
          count: posts.length,
          panel: (
            <SectionTabs
              id="rb2g"
              label="Groups"
              tabs={groups.length ? groups.map((g) => {
                const set = themeSetOf(cfg, g.setId);
                return {
                  key: g.id,
                  label: g.name,
                  count: posts.filter((p) => p.groupId === g.id).length,
                  panel: (
                    <Panel>
                      <Heading as="h2" size="md" mb={2}>{g.name} · {set.name}</Heading>
                      {set.themes.map((t) => {
                        const ps = posts.filter((p) => p.groupId === g.id && p.themeId === t.id);
                        return (
                          <Box key={t.id} mt={3}>
                            <Heading as="h3" size="sm" mb={1}>{t.name} <RagPill rag={t.rag} /></Heading>
                            {ps.length ? ps.map((p) => <B2Post key={p.id} post={p} />) : <Text color="brand.muted" fontSize="sm">No posts.</Text>}
                          </Box>
                        );
                      })}
                    </Panel>
                  ),
                };
              }) : [{ key: 'none', label: 'Groups', panel: <Text color="brand.muted">No groups yet.</Text> }]}
            />
          ),
        },
      ]}
    />
  );
}

function ResultsDay2() {
  const { cfg, data } = useApp();
  const notes = data.notes;
  const rooms = cfg.rooms;
  const typeLabel = (n) => (NOTE_TYPES.find((x) => x.id === n.type) || NOTE_TYPES[0]).label;
  const sumRows = rooms.map((r) => {
    const ns = notes.filter((n) => n.roomId === r.id);
    const row = { id: r.id, name: r.name, presenter: r.presenter, status: RAG[r.rag] || r.rag, total: ns.length };
    NOTE_TYPES.forEach((t) => { row[t.id] = ns.filter((n) => n.type === t.id).length; });
    return row;
  });
  const allRows = notes.slice().sort((a, b) => b.ts - a.ts).map((n) => {
    const r = rooms.find((x) => x.id === n.roomId) || {};
    return { id: n.id, room: r.name || '', type: typeLabel(n), text: n.text, author: n.author, ts: n.ts, when: fmtTs(n.ts) };
  });

  return (
    <SectionTabs
      id="rd2"
      label="Day 2 results"
      tabs={[
        {
          key: 'overview',
          label: 'Overview',
          count: notes.length,
          panel: (
            <Box>
              <KpiGrid items={[
                { value: notes.length, label: 'notes' },
                { value: rooms.length, label: 'rooms' },
                { value: rooms.filter((r) => r.open).length, label: 'open rooms' },
              ]}
              />
              <Panel mb={4}>
                <Heading as="h2" size="md" mb={3}>Notes per room</Heading>
                <DataTable
                  id="d2sum"
                  caption="Notes per room, sortable and filterable"
                  rows={sumRows}
                  columns={[
                    { key: 'name', label: 'Room', get: (r) => r.name },
                    { key: 'presenter', label: 'Presenter', filter: true, get: (r) => r.presenter },
                    { key: 'status', label: 'Status', filter: true, get: (r) => r.status },
                    ...NOTE_TYPES.map((t) => ({ key: t.id, label: t.label, type: 'num', get: (r) => String(r[t.id]), sort: (r) => r[t.id] })),
                    { key: 'total', label: 'Total', type: 'num', get: (r) => String(r.total), sort: (r) => r.total },
                  ]}
                />
              </Panel>
              <Panel>
                <Heading as="h2" size="md" mb={3}>All notes</Heading>
                <DataTable
                  id="d2all"
                  caption="All notes, sortable and filterable"
                  rows={allRows}
                  empty="No notes yet."
                  columns={[
                    { key: 'room', label: 'Room', filter: true, get: (r) => r.room },
                    { key: 'type', label: 'Type', filter: true, get: (r) => r.type },
                    { key: 'text', label: 'Note', get: (r) => r.text },
                    { key: 'author', label: 'Posted by', filter: true, get: (r) => r.author },
                    { key: 'when', label: 'Posted', type: 'num', get: (r) => r.when, sort: (r) => r.ts },
                  ]}
                />
              </Panel>
            </Box>
          ),
        },
        ...rooms.map((r) => {
          const ns = notes.filter((n) => n.roomId === r.id).sort((a, b) => b.ts - a.ts);
          return {
            key: r.id,
            label: r.name,
            sym: `${ragSym(r.rag)}${r.open ? '' : '🔒'}`,
            rag: r.rag,
            count: ns.length,
            sr: RAG[r.rag] || '',
            panel: (
              <Panel borderLeft="6px solid" borderLeftColor={r.rag === 'R' ? 'brand.red' : r.rag === 'A' ? 'brand.amber' : 'brand.green'}>
                <Flex justify="space-between" gap={2} wrap="wrap" mb={2}>
                  <Heading as="h3" size="sm">{r.name} <RagPill rag={r.rag} /></Heading>
                </Flex>
                <Text fontSize="sm" color="brand.muted" mb={2}>Presenter: <Text as="b" color="brand.ink">{r.presenter}</Text></Text>
                <Text mb={3}>{r.summary}</Text>
                <NoteWall id={`rd2-${r.id}`} notes={ns} empty="No notes." />
              </Panel>
            ),
          };
        }),
      ]}
    />
  );
}
