import { useState } from 'react';
import { Box, Button, Flex, Heading, Text, Textarea } from '@chakra-ui/react';
import { LuProjector } from 'react-icons/lu';
import { NOTE_STYLES, NOTE_TYPES, RAG } from '../data/constants';
import { useApp } from '../context/AppContext';
import { ragSym, uid } from '../utils/helpers';
import { ErrBox, LockedCard, Muted, NoteWall, PageTitle, Panel, PreviewNote, RagPill, SectionTabs, useErrorScroll } from './ui';

function RoomPanel({ room }) {
  const { data, ui, patchUi, me, isAdmin, addItem, toast } = useApp();
  const notes = data.notes.filter((n) => n.roomId === room.id).slice().sort((a, b) => b.ts - a.ts);
  const form = ui.noteForms[room.id] || { type: '', text: '' };
  const [errors, setErrors] = useState([]);
  const setErrNode = useErrorScroll(errors);
  const canPost = room.open || isAdmin;

  function setForm(patch) {
    patchUi((u) => ({ ...u, noteForms: { ...u.noteForms, [room.id]: { ...form, ...patch } } }));
  }

  function submit(e) {
    e.preventDefault();
    const live = ui.noteForms[room.id] || form;
    if (!room.open && !isAdmin) { toast('This room is closed now.'); return; }
    const errs = [];
    if (!live.type) errs.push('Choose a note type.');
    if (!String(live.text || '').trim()) errs.push('Write your note.');
    if (errs.length) { setErrors(errs); return; }
    addItem('notes', { id: uid('n'), roomId: room.id, type: live.type, text: live.text.trim(), author: me, ts: Date.now() });
    patchUi((u) => ({ ...u, noteForms: { ...u.noteForms, [room.id]: { type: live.type, text: '' } } }));
    setErrors([]);
    toast('Note posted');
  }

  return (
    <Panel borderLeft="6px solid" borderLeftColor={room.rag === 'R' ? 'brand.red' : room.rag === 'A' ? 'brand.amber' : room.rag === 'G' ? 'brand.green' : 'brand.line'}>
      <Flex justify="space-between" align="flex-start" gap={3} wrap="wrap" mb={2}>
        <Heading as="h2" id={`room-${room.id}`} size="md">{room.name}</Heading>
        <Flex gap={2} align="center">
          <RagPill rag={room.rag} />
          <Box as="span" borderRadius="full" px={2.5} py="3px" fontSize="xs" fontWeight="800" bg={room.open ? 'brand.greenL' : '#E6EAEE'} color={room.open ? 'brand.greenD' : 'brand.muted'}>
            {room.open ? '● Open' : '🔒 Locked'}
          </Box>
        </Flex>
      </Flex>
      <Text fontSize="sm" color="brand.muted" mb={2}>Presenter: <Text as="b" color="brand.ink">{room.presenter}</Text></Text>
      <Text mb={3}>{room.summary}</Text>
      {canPost ? (
        <>
          {!room.open ? <PreviewNote>Room is locked for participants (Admin preview).</PreviewNote> : null}
          <form onSubmit={submit} noValidate>
            <Box as="fieldset" border="0" p={0} mb={3}>
              <Text as="legend" fontWeight="700" mb={2}>Note type</Text>
              <Flex wrap="wrap" gap={2}>
                {NOTE_TYPES.map((t) => {
                  const on = form.type === t.id;
                  const style = NOTE_STYLES[t.id];
                  return (
                    <Box as="label" key={t.id} position="relative" cursor="pointer" borderRadius="full" _focusWithin={{ outline: '3px solid', outlineColor: 'brand.orange', outlineOffset: '2px' }}>
                      <input type="radio" name={`nt-${room.id}`} value={t.id} checked={on} onChange={() => setForm({ type: t.id })} style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }} />
                      <Flex as="span" align="center" minH="48px" px={4} borderRadius="full" border="1.5px solid" borderColor={on ? style.activeBg : '#AEB8C3'} bg={on ? style.activeBg : 'white'} color={on ? style.activeColor : 'brand.ink'} fontWeight="600">{t.label}</Flex>
                    </Box>
                  );
                })}
              </Flex>
            </Box>
            <Text as="label" htmlFor={`note-${room.id}`} display="block" fontWeight="600" mb={1.5}>Your note</Text>
            <Textarea id={`note-${room.id}`} rows={2} maxLength={280} value={form.text} placeholder="Keep it short and specific" onChange={(e) => setForm({ text: e.target.value })} mb={3} />
            <ErrBox messages={errors} innerRef={setErrNode} />
            <Flex gap={2} wrap="wrap">
              <Button type="submit" variant="primary">Post note</Button>
              <Button type="button" variant="blue" leftIcon={<LuProjector />} onClick={() => patchUi({ projector: `room:${room.id}` })}>Projector view</Button>
            </Flex>
          </form>
          <Heading as="h3" size="sm" mt={4} mb={2}>Wall ({notes.length})</Heading>
          <NoteWall id={`d2-${room.id}`} notes={notes} empty="No notes yet." />
        </>
      ) : (
        <Text color="brand.muted">🔒 This room opens when {room.presenter} presents.</Text>
      )}
    </Panel>
  );
}

export default function Day2View() {
  const { cfg, data, isAdmin } = useApp();
  const released = !!cfg.released.day2;
  if (!released && !isAdmin) {
    return <LockedCard title="Day 2 – Readiness challenge rooms isn't open yet">Your facilitator will release this section when it's time. It will appear here automatically – no need to refresh.</LockedCard>;
  }
  return (
    <Box>
      {!released && isAdmin ? <PreviewNote>🔒 Day 2 is locked for participants. You are previewing as Admin.</PreviewNote> : null}
      <PageTitle>Day 2 – Readiness challenge rooms</PageTitle>
      <Muted>Rooms open one by one as each lead presents. Post sticky notes while a room is open.</Muted>
      <SectionTabs
        id="d2"
        label="Challenge rooms"
        tabs={cfg.rooms.map((r) => {
          const notes = data.notes.filter((n) => n.roomId === r.id);
          return {
            key: r.id,
            label: r.name,
            sym: `${ragSym(r.rag)}${r.open ? '' : '🔒'}`,
            rag: r.rag,
            count: notes.length,
            sr: `${RAG[r.rag] || ''}, ${r.open ? 'open' : 'locked'}`,
            panel: <RoomPanel room={r} />,
          };
        })}
      />
    </Box>
  );
}
