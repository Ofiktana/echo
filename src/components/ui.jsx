import { useEffect, useMemo, useState } from 'react';
import {
  Accordion, AccordionButton, AccordionIcon, AccordionItem, AccordionPanel,
  Alert, AlertDescription, Box, Button, Flex, FormControl, FormLabel, Heading,
  HStack, Input, Select, SimpleGrid, Switch, Table, Tbody, Td, Text, Th, Thead, Tr,
  UnorderedList, ListItem, VisuallyHidden,
} from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { BAR_COLORS, CAT_STYLES, NOTE_STYLES, NOTE_TYPES, RAG } from '../data/constants';
import { useApp } from '../context/AppContext';

export function EchoMark({ size = 36, title }) {
  const raw = useMemo(() => Math.random().toString(36).slice(2, 8), []);
  const gid = `eg-${raw}`;
  return (
    <Box
      as="svg"
      width={`${size}px`}
      height={`${size}px`}
      viewBox="0 0 48 48"
      flexShrink={0}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
      aria-label={title}
      display="block"
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#00A355" />
          <stop offset="1" stopColor="#006B35" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#${gid})`} />
      <g fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round">
        <path d="M18.79 17.11A9 9 0 0 1 18.79 30.89" />
        <path d="M23.28 11.74A16 16 0 0 1 23.28 36.26" strokeOpacity=".7" />
        <path d="M27.78 6.38A23 23 0 0 1 27.78 41.62" strokeOpacity=".4" />
      </g>
      <circle cx="13" cy="24" r="4.2" fill="#F05A28" />
    </Box>
  );
}

export function Panel({ children, ...props }) {
  return (
    <Box
      bg="white"
      border="1px solid"
      borderColor="brand.line"
      borderRadius="18px"
      p={{ base: 4, md: 5 }}
      boxShadow="0 1px 2px rgba(16,24,40,.05), 0 10px 28px rgba(16,24,40,.06)"
      {...props}
    >
      {children}
    </Box>
  );
}

export function PageTitle({ children, extra, as = 'h1' }) {
  return (
    <Flex align="center" justify="space-between" gap={3} wrap="wrap" mb={3}>
      <Heading as={as} size={as === 'h1' ? 'lg' : 'md'} display="flex" alignItems="center" gap={3}>
        <Box w="6px" h="1.05em" borderRadius="full" bg="brand.orange" flexShrink={0} />
        {children}
      </Heading>
      {extra}
    </Flex>
  );
}

export function Crumb({ children }) {
  return <Text fontSize="sm" color="brand.muted" mt={-1} mb={2}>{children}</Text>;
}

export function Muted({ children, ...props }) {
  return <Text color="brand.muted" mb={3} {...props}>{children}</Text>;
}

export function ErrBox({ messages, innerRef }) {
  if (!messages?.length) return null;
  return (
    <Alert ref={innerRef} status="error" borderRadius="10px" bg="brand.redL" border="1px solid" borderColor="brand.redD" color="#7a0b10" alignItems="flex-start" my={2}>
      <Box>
        <Text fontWeight="700">Almost there:</Text>
        <UnorderedList mt={1} mb={0} pl={1}>
          {messages.map((m) => <ListItem key={m}>{m}</ListItem>)}
        </UnorderedList>
      </Box>
    </Alert>
  );
}

export function PreviewNote({ children }) {
  return (
    <Box bg="brand.amberL" border="1px dashed" borderColor="#b07d00" borderRadius="10px" px={3} py={2.5} mb={3.5} fontWeight="600">
      {children}
    </Box>
  );
}

export function LockedCard({ title, children, icon = '🔒' }) {
  return (
    <Panel textAlign="center" py={10} px={6}>
      <Text fontSize="5xl" lineHeight="1" mb={2} aria-hidden="true">{icon}</Text>
      <Heading as="h1" size="lg" justifyContent="center" display="flex" alignItems="center" gap={3} mb={2}>
        <Box w="6px" h="1.05em" borderRadius="full" bg="brand.orange" />
        {title}
      </Heading>
      <Text color="brand.muted" mb={4}>{children}</Text>
      <Button as={RouterLink} to="/agenda">See the agenda</Button>
    </Panel>
  );
}

export function RagPill({ rag }) {
  const map = {
    R: { bg: 'brand.redD', color: 'white', mark: '●' },
    A: { bg: 'brand.amber', color: '#1b1b1b', mark: '▲' },
    G: { bg: 'brand.green', color: 'white', mark: '■' },
  };
  const s = map[rag] || { bg: 'gray.200', color: 'brand.ink', mark: '' };
  return (
    <Box as="span" display="inline-flex" alignItems="center" gap={1.5} borderRadius="full" px={2.5} py="3px" fontSize="xs" fontWeight="800" whiteSpace="nowrap" bg={s.bg} color={s.color}>
      {s.mark} {RAG[rag] || rag}
    </Box>
  );
}

export function CatPill({ cat }) {
  const key = String(cat || '').replace(/\s+/g, '');
  const s = CAT_STYLES[key] || { bg: 'gray.100', color: 'brand.ink', border: 'brand.line' };
  return (
    <Box as="span" display="inline-flex" alignItems="center" borderRadius="full" px={2.5} py="2px" fontSize="xs" fontWeight="700" border="1.5px solid" bg={s.bg} color={s.color} borderColor={s.border}>
      {cat}
    </Box>
  );
}

export function SubNav({ label, items }) {
  return (
    <Flex
      as="nav"
      aria-label={label}
      bg="#E6EAEE"
      p="4px"
      borderRadius="14px"
      mb={3.5}
      overflowX="auto"
      gap={1.5}
      boxShadow="inset 0 1px 2px rgba(16,24,40,.08)"
    >
      {items.map((item) => (
        <Button
          key={item.to}
          as={RouterLink}
          to={item.to}
          flex="1 0 auto"
          minH="48px"
          borderRadius="9px"
          variant="ghost"
          fontWeight="600"
          color={item.current ? 'brand.greenD' : 'brand.muted'}
          bg={item.current ? 'white' : 'transparent'}
          boxShadow={item.current ? '0 1px 3px rgba(0,0,0,.12)' : 'none'}
          aria-current={item.current ? 'page' : undefined}
          _hover={{ bg: item.current ? 'white' : 'whiteAlpha.700' }}
          whiteSpace="nowrap"
          px={{ base: 2.5, sm: 3.5 }}
        >
          {item.label}
          {item.locked ? <Box as="span" aria-hidden="true" ml={1}>🔒</Box> : null}
          {item.locked ? <VisuallyHidden> (locked)</VisuallyHidden> : null}
        </Button>
      ))}
    </Flex>
  );
}

export function SwitchRow({ id, label, hint, isChecked, onChange }) {
  return (
    <FormControl display="flex" alignItems="center" justifyContent="space-between" gap={3} minH="56px" py={1.5} mb={0} borderBottom="1px solid" borderColor="brand.line" _last={{ borderBottom: 0 }}>
      <FormLabel htmlFor={id} mb={0} cursor="pointer" flex="1">
        {label}
        {hint ? <Text as="span" display="block" fontWeight="500" color="brand.muted" fontSize="sm" mt={0.5}>{hint}</Text> : null}
      </FormLabel>
      <Switch id={id} isChecked={!!isChecked} onChange={onChange} size="lg" />
    </FormControl>
  );
}

export function PersonSelect({ id, value, onChange, emptyLabel = 'Choose a person…', people }) {
  return (
    <Select id={id} value={value || ''} onChange={onChange} bg="white">
      <option value="">{emptyLabel}</option>
      {people.map((p) => <option key={p} value={p}>{p}</option>)}
    </Select>
  );
}

export function RememberAccordion({ id, title, children }) {
  const { isSectionOpen, setSectionOpen, registerSection } = useApp();
  useEffect(() => registerSection(id), [id, registerSection]);
  const open = isSectionOpen(id);
  return (
    <Accordion allowToggle index={open ? 0 : -1} onChange={(idx) => setSectionOpen(id, idx !== -1)} reduceMotion>
      <AccordionItem border="1px solid" borderColor="brand.line" borderRadius="12px" mb={2.5} bg="white" overflow="hidden">
        <AccordionButton minH="52px" px={3.5} fontWeight="700" _hover={{ bg: 'brand.greenL' }} textAlign="left">
          <AccordionIcon mr={2} color="brand.muted" />
          <Box flex="1">{title}</Box>
        </AccordionButton>
        <AccordionPanel px={3.5} pb={3.5}>{children}</AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}

export function KpiGrid({ items }) {
  const accents = ['brand.green', 'brand.orange', 'brand.blue'];
  return (
    <SimpleGrid columns={{ base: 2, md: 3, xl: Math.min(items.length, 5) }} gap={2.5} mb={4}>
      {items.map((item, i) => (
        <Box key={item.label} bg="white" border="1px solid" borderColor="brand.line" borderLeft="5px solid" borderLeftColor={i === 1 ? accents[1] : i === 2 ? accents[2] : accents[0]} borderRadius="12px" p={3} boxShadow="0 1px 2px rgba(16,24,40,.05)">
          <Text as="b" fontSize="2xl" display="block" color="brand.greenD" lineHeight="1.1">{item.value}</Text>
          <Text fontSize="sm">{item.label}</Text>
        </Box>
      ))}
    </SimpleGrid>
  );
}

export function Bars({ list, suffix = '', max, multi = false }) {
  if (!list?.length) return <Text color="brand.muted">No data yet.</Text>;
  const m = max || Math.max(1, ...list.map((x) => x.v));
  return (
    <Flex direction="column" gap={2}>
      {list.map((x, i) => (
        <GridBar key={x.label} label={x.label} value={x.v} width={`${Math.round((x.v / m) * 100)}%`} suffix={suffix} color={multi ? BAR_COLORS[i % BAR_COLORS.length] : undefined} />
      ))}
    </Flex>
  );
}

function GridBar({ label, value, width, suffix, color }) {
  return (
    <Box display="grid" gridTemplateColumns={{ base: '1fr', sm: 'minmax(120px, 38%) 1fr 52px' }} gap={2.5} alignItems="center" fontSize="sm">
      <Text>{label}</Text>
      <Box bg="#E6EAEE" borderRadius="6px" h="20px" overflow="hidden" aria-hidden="true">
        <Box h="100%" w={width} bg={color || 'brand.green'} borderRadius="6px" />
      </Box>
      <Text fontWeight="700" textAlign="right" fontVariantNumeric="tabular-nums">{value}{suffix}</Text>
    </Box>
  );
}

export function Donut({ pct }) {
  const col = pct >= 60 ? '#B3121A' : pct >= 40 ? '#C98A00' : '#2E8A85';
  return (
    <Box as="svg" width="58px" height="58px" viewBox="0 0 42 42" role="img" aria-label={`${pct}% yes`} mx="auto" display="block">
      <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#E6EAEE" strokeWidth="6" />
      <circle cx="21" cy="21" r="15.9155" fill="none" stroke={col} strokeWidth="6" strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset="25" />
      <text x="21" y="24.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1B2430">{pct}%</text>
    </Box>
  );
}

export function PlaceholderCard({ lines }) {
  return (
    <Box border="2px dashed" borderColor="brand.teal" bg="#F4FBFA" borderRadius="18px" p={5} mb={4}>
      <Flex align="center" justify="space-between" gap={3} wrap="wrap" mb={2}>
        <Heading as="h2" size="md">Auto-summary</Heading>
        <Box as="span" bg="#145a57" color="white" fontSize="xs" fontWeight="800" borderRadius="full" px={2.5} py="2px">PLACEHOLDER · future AI analysis</Box>
      </Flex>
      <Text fontSize="sm" color="brand.muted" mb={2}>This card will be replaced by an AI-generated synthesis. For now it shows simple computed highlights.</Text>
      <UnorderedList>
        {lines.filter(Boolean).map((l) => <ListItem key={l}>{l}</ListItem>)}
      </UnorderedList>
    </Box>
  );
}

const tabMemory = {};

export function SectionTabs({ id, label, tabs }) {
  const initial = Math.max(0, tabs.findIndex((t) => t.label === tabMemory[id]));
  const [index, setIndex] = useState(initial);
  const safe = index >= 0 && index < tabs.length ? index : 0;
  useEffect(() => {
    const found = tabs.findIndex((t) => t.label === tabMemory[id]);
    setIndex(found >= 0 ? found : 0);
  }, [id]);
  useEffect(() => {
    if (tabs[safe]) tabMemory[id] = tabs[safe].label;
  }, [id, safe, tabs]);

  function select(next) {
    const n = (next + tabs.length) % tabs.length;
    setIndex(n);
    const btn = document.getElementById(`vt-${id}-${n}`);
    if (btn) btn.focus();
  }

  function onKey(e, i) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'Home') select(0);
    else if (e.key === 'End') select(tabs.length - 1);
    else select(i + (e.key === 'ArrowRight' ? 1 : -1));
  }

  return (
    <Box>
      <Flex role="tablist" aria-label={label} gap={1.5} overflowX="auto" borderBottom="2px solid" borderColor="brand.line" mb={4}>
        {tabs.map((t, i) => {
          const selected = i === safe;
          const symColor = t.rag === 'R' ? 'brand.redD' : t.rag === 'A' ? '#9a6a00' : t.rag === 'G' ? 'brand.greenD' : 'inherit';
          return (
            <Button
              key={t.key || t.label}
              id={`vt-${id}-${i}`}
              role="tab"
              type="button"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              variant="ghost"
              flex="0 0 auto"
              minH="48px"
              borderRadius="12px 12px 0 0"
              borderBottom="4px solid"
              borderColor={selected ? 'brand.green' : 'transparent'}
              mb="-2px"
              color={selected ? 'brand.greenD' : 'brand.muted'}
              bg={selected ? 'white' : 'transparent'}
              boxShadow={selected ? '0 -2px 8px rgba(16,24,40,.05)' : 'none'}
              fontWeight="700"
              onClick={() => setIndex(i)}
              onKeyDown={(e) => onKey(e, i)}
              _hover={{ bg: 'brand.greenL', color: 'brand.greenD' }}
            >
              {t.sym ? <Box as="span" aria-hidden="true" color={symColor} fontSize="sm">{t.sym}</Box> : null}
              <Box as="span">{t.label}</Box>
              {t.count !== undefined ? (
                <Box as="span" bg={selected ? 'brand.green' : 'brand.blueL'} color={selected ? 'white' : 'brand.blue'} borderRadius="full" px={2} fontSize="xs">{t.count}</Box>
              ) : null}
              {t.sr ? <VisuallyHidden> ({t.sr})</VisuallyHidden> : null}
            </Button>
          );
        })}
      </Flex>
      {tabs.map((t, i) => (
        <Box key={t.key || t.label} role="tabpanel" aria-labelledby={`vt-${id}-${i}`} hidden={i !== safe} display={i === safe ? 'block' : 'none'}>
          {t.panel}
        </Box>
      ))}
    </Box>
  );
}

const tableMemory = {};

export function DataTable({ id, columns, rows, caption, minW = '640px', empty = 'No rows yet.' }) {
  const [st, setSt] = useState(() => tableMemory[id] || { q: '', s: -1, d: 1, f: {} });
  useEffect(() => { tableMemory[id] = st; }, [id, st]);

  const filters = columns
    .map((col, i) => (col.filter ? { col, i } : null))
    .filter(Boolean);

  const filterOptions = useMemo(() => {
    const map = {};
    filters.forEach(({ col, i }) => {
      map[i] = Array.from(new Set(rows.map((r) => String(col.get(r) ?? '')).filter(Boolean)))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    });
    return map;
  }, [rows, columns]);

  const sorted = useMemo(() => {
    const list = rows.slice();
    if (st.s >= 0 && columns[st.s]) {
      const col = columns[st.s];
      list.sort((a, b) => {
        const x = col.sort ? col.sort(a) : col.get(a);
        const y = col.sort ? col.sort(b) : col.get(b);
        const cmp = col.type === 'num'
          ? (parseFloat(x) || 0) - (parseFloat(y) || 0)
          : String(x ?? '').localeCompare(String(y ?? ''), undefined, { numeric: true, sensitivity: 'base' });
        return cmp * st.d;
      });
    }
    return list;
  }, [rows, st.s, st.d, columns]);

  const q = st.q.toLowerCase();
  const visible = sorted.filter((row) => {
    if (q && !columns.some((col) => String(col.get(row) ?? '').toLowerCase().includes(q))) return false;
    return Object.keys(st.f).every((i) => !st.f[i] || String(columns[+i].get(row) ?? '') === st.f[i]);
  });

  function sortBy(i) {
    setSt((prev) => ({ ...prev, s: i, d: prev.s === i ? -prev.d : 1 }));
  }

  function clear() {
    setSt({ q: '', s: -1, d: 1, f: {} });
  }

  if (!rows.length) {
    return (
      <Box overflowX="auto">
        <Table size="sm" minW={minW} className="reg">
          {caption ? <VisuallyHidden as="caption">{caption}</VisuallyHidden> : null}
          <Thead><Tr>{columns.map((c) => <Th key={c.key}>{c.label}</Th>)}</Tr></Thead>
          <Tbody><Tr><Td colSpan={columns.length} color="brand.muted">{empty}</Td></Tr></Tbody>
        </Table>
      </Box>
    );
  }

  return (
    <Box>
      <Flex wrap="wrap" gap={2.5} align="center" mb={3} p={2.5} bg="#F6F8FA" border="1px solid" borderColor="brand.line" borderRadius="12px">
        <Input
          type="search"
          placeholder="Search this table…"
          aria-label="Search this table"
          value={st.q}
          onChange={(e) => setSt((prev) => ({ ...prev, q: e.target.value }))}
          flex="1 1 220px"
          minW={0}
          bg="white"
        />
        {filters.map(({ col, i }) => (
          <Select
            key={col.key}
            aria-label={`Filter by ${col.label}`}
            value={st.f[i] || ''}
            onChange={(e) => setSt((prev) => ({ ...prev, f: { ...prev.f, [i]: e.target.value } }))}
            maxW="220px"
            bg="white"
          >
            <option value="">{`All ${col.label.toLowerCase()}`}</option>
            {(filterOptions[i] || []).map((v) => <option key={v} value={v}>{v}</option>)}
          </Select>
        ))}
        <Button size="sm" variant="ghost" onClick={clear}>Clear</Button>
        <Text ml="auto" fontSize="sm" color="brand.muted" fontWeight="600" role="status">
          {`Showing ${visible.length} of ${rows.length}`}
        </Text>
      </Flex>
      <Box overflowX="auto">
        <Table size="sm" minW={minW}>
          {caption ? <VisuallyHidden as="caption">{caption}</VisuallyHidden> : null}
          <Thead>
            <Tr>
              {columns.map((col, i) => {
                const active = st.s === i;
                const arrow = active ? (st.d > 0 ? '▲' : '▼') : '↕';
                return (
                  <Th key={col.key} bg={active ? 'brand.greenL' : '#F1F4F7'} whiteSpace="nowrap" aria-sort={active ? (st.d > 0 ? 'ascending' : 'descending') : 'none'}>
                    <Button variant="ghost" size="sm" minH="44px" px={1} onClick={() => sortBy(i)} fontWeight="700">
                      {col.label} <Box as="span" color="brand.greenD" fontSize="xs" aria-hidden="true">{arrow}</Box>
                    </Button>
                  </Th>
                );
              })}
            </Tr>
          </Thead>
          <Tbody>
            {visible.map((row) => (
              <Tr key={row.id} _hover={{ bg: 'brand.greenL' }} sx={{ '&:nth-of-type(even)': { bg: '#F8FAFB' } }}>
                {columns.map((col) => (
                  <Td key={col.key} verticalAlign="top">{col.render ? col.render(row) : col.get(row)}</Td>
                ))}
              </Tr>
            ))}
            {!visible.length ? (
              <Tr>
                <Td colSpan={columns.length} textAlign="center" py={5} color="brand.muted">No rows match your search or filters.</Td>
              </Tr>
            ) : null}
          </Tbody>
        </Table>
      </Box>
    </Box>
  );
}

const noteMemory = {};

export function NoteCard({ note }) {
  const type = NOTE_TYPES.find((t) => t.id === note.type) || NOTE_TYPES[0];
  const style = NOTE_STYLES[type.id];
  return (
    <Box
      className="sticky-note"
      borderRadius="2px 2px 18px 2px"
      p="20px 14px 12px"
      minH="110px"
      bg={style.bg}
      borderTop="6px solid"
      borderColor={style.border}
      boxShadow="0 8px 14px rgba(16,24,40,.16), 0 1px 2px rgba(16,24,40,.1)"
      whiteSpace="pre-wrap"
      position="relative"
      transition="transform .15s, box-shadow .15s"
      sx={{
        transform: 'rotate(-0.8deg)',
        '&:nth-of-type(3n+2)': { transform: 'rotate(0.9deg)' },
        '&:nth-of-type(3n)': { transform: 'rotate(-0.2deg)' },
        '&:hover': { transform: 'rotate(0) translateY(-3px) scale(1.02)', boxShadow: '0 14px 22px rgba(16,24,40,.2)' },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '-10px',
          left: '50%',
          width: '56px',
          height: '16px',
          marginLeft: '-28px',
          background: 'rgba(255,255,255,.65)',
          boxShadow: '0 1px 2px rgba(0,0,0,.14)',
          transform: 'rotate(-2deg)',
        },
      }}
    >
      <Text as="span" display="block" fontSize="xs" fontWeight="800" textTransform="uppercase" letterSpacing="0.04em" mb={1}>{type.label}</Text>
      {note.text}
      <Text as="span" display="block" fontSize="sm" color="brand.muted" mt={2}>— {note.author}</Text>
    </Box>
  );
}

export function NoteWall({ id, notes, empty = 'No notes yet.', min = '200px' }) {
  const [st, setSt] = useState(() => noteMemory[id] || { q: '', t: '' });
  useEffect(() => { noteMemory[id] = st; }, [id, st]);
  if (!notes.length) return <Text color="brand.muted">{empty}</Text>;
  const q = st.q.toLowerCase();
  const shown = notes.filter((n) => (!st.t || n.type === st.t) && (!q || `${n.text} ${n.author}`.toLowerCase().includes(q)));
  return (
    <Box>
      <Flex wrap="wrap" gap={2.5} align="center" mb={3} p={2.5} bg="#F6F8FA" border="1px solid" borderColor="brand.line" borderRadius="12px">
        <Input className="nf-q" type="search" placeholder="Search notes…" aria-label="Search notes" value={st.q} onChange={(e) => setSt((s) => ({ ...s, q: e.target.value }))} flex="1 1 220px" bg="white" />
        <Select aria-label="Filter notes by type" value={st.t} onChange={(e) => setSt((s) => ({ ...s, t: e.target.value }))} maxW="220px" bg="white">
          <option value="">All types</option>
          {NOTE_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </Select>
        <Text ml="auto" fontSize="sm" color="brand.muted" fontWeight="600" role="status">{`Showing ${shown.length} of ${notes.length} notes`}</Text>
      </Flex>
      <Box display="grid" gap="18px" gridTemplateColumns={`repeat(auto-fill, minmax(${min}, 1fr))`}>
        {shown.map((n) => <NoteCard key={n.id} note={n} />)}
      </Box>
    </Box>
  );
}

export function Postcard({ card, onEdit }) {
  return (
    <Box
      as="article"
      bg="#FFFDF7"
      border="1px solid #E8DDC4"
      borderRadius="8px"
      p={5}
      position="relative"
      boxShadow="0 8px 18px rgba(80,60,20,.08)"
      backgroundImage="repeating-linear-gradient(transparent 0 31px, #EFE6D2 31px 32px)"
    >
      <Flex
        position="absolute"
        top="14px"
        right="14px"
        w="56px"
        h="64px"
        border="2px dashed"
        borderColor="brand.orange"
        borderRadius="4px"
        align="center"
        justify="center"
        fontWeight="800"
        color="#8f2c09"
        bg="white"
        fontSize="sm"
      >
        2027
      </Flex>
      <Heading as="h3" size="md" pr="70px" mb={2}>Commitment postcard</Heading>
      <Text fontFamily='"Caveat", "Segoe Print", "Bradley Hand", cursive' fontSize="xl" fontWeight="700" mb={2}>From: {card.name}</Text>
      <PostcardBit label="A behaviour in my area that undermined delivery in 2026" value={card.behaviour} />
      <PostcardBit label="From Monday I will personally" value={card.differently} />
      <PostcardBit label="What I need from this team" value={card.need} />
      {onEdit ? <Button size="sm" mt={3} onClick={onEdit}>Edit my card</Button> : null}
    </Box>
  );
}

function PostcardBit({ label, value }) {
  return (
    <Box mt={2}>
      <Text fontSize="xs" fontWeight="700" color="brand.muted">{label}</Text>
      <Text whiteSpace="pre-wrap">{value}</Text>
    </Box>
  );
}

export function useErrorScroll(messages) {
  const [node, setNode] = useState(null);
  useEffect(() => {
    if (messages?.length && node) node.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [messages, node]);
  return setNode;
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <FormControl mb={3.5}>
      <FormLabel htmlFor={htmlFor}>{label}</FormLabel>
      {children}
      {hint ? <AlertDescription as="p" mt={1} fontSize="sm" color="brand.muted">{hint}</AlertDescription> : null}
    </FormControl>
  );
}

export function Hint({ children }) {
  return <Text fontSize="sm" color="brand.muted" mt={1}>{children}</Text>;
}
