import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Button, Flex, Grid, Heading, Text } from '@chakra-ui/react';
import { useApp } from '../context/AppContext';
import { NoteWall, Postcard, RagPill } from './ui';
import { ResultsBody, resultsMeta } from './ResultsView';

export default function Projector() {
  const { ui, patchUi, cfg, data } = useApp();
  const { pathname } = useLocation();
  const kind = ui.projector;

  function close() {
    patchUi({ projector: null });
    try {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch (e) { /* fullscreen unsupported */ }
  }

  useEffect(() => {
    if (!kind) return undefined;
    const opened = Date.now();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
    };
    const onFs = () => {
      if (Date.now() - opened < 400) return;
      if (!document.fullscreenElement) patchUi({ projector: null });
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onFs);
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (e) { /* ignore */ }
    document.getElementById('proj-close')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onFs);
    };
  }, [kind]);

  let title = '';
  let body = null;
  if (kind === 'results') {
    title = resultsMeta(pathname).title;
    body = <ResultsBody />;
  } else if (kind === 'postcards') {
    title = 'Commitment postcards';
    const cards = data.postcards.slice().sort((a, b) => b.ts - a.ts);
    body = (
      <Grid templateColumns="repeat(auto-fill, minmax(320px, 1fr))" gap={4}>
        {cards.map((card) => <Postcard key={card.id} card={card} />)}
      </Grid>
    );
  } else if (kind && kind.startsWith('room:')) {
    const room = cfg.rooms.find((x) => x.id === kind.slice(5));
    if (room) {
      title = `${room.name} – ${room.presenter}`;
      const notes = data.notes.filter((n) => n.roomId === room.id).slice().sort((a, b) => b.ts - a.ts);
      body = (
        <Box>
          <Flex gap={3} align="center" mb={3} wrap="wrap">
            <RagPill rag={room.rag} />
            <Text>{room.summary}</Text>
          </Flex>
          <NoteWall id={`proj-${room.id}`} notes={notes} empty="No notes yet." min="260px" />
        </Box>
      );
    }
  }

  return (
    <Box
      id="projector"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} projector view`}
      position="fixed"
      inset={0}
      zIndex={300}
      bg="white"
      overflow="auto"
      px={{ base: 4, md: 8 }}
      py={6}
      fontSize="lg"
    >
      <Flex position="sticky" top={0} bg="white" zIndex={2} py={2} mb={4} justify="space-between" align="center" gap={3}>
        <Heading as="h1" size="xl" color="brand.greenD">{title}</Heading>
        <Button id="proj-close" onClick={close}>✕ Exit projector (Esc)</Button>
      </Flex>
      {body}
    </Box>
  );
}
