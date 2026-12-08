import { useMemo } from 'react';
import { Box, Button, Flex, Text } from '@chakra-ui/react';
import { CAT_STYLES } from '../data/constants';
import { useApp } from '../context/AppContext';
import { catKey, fmtTs, nowMinutes, sortAgenda, toMin } from '../utils/helpers';
import { CatPill, PageTitle } from './ui';

export default function AgendaView() {
  const { cfg, ui, patchUi, tick } = useApp();
  const day = ui.agendaDay === 'day2' ? 'day2' : 'day1';
  const items = sortAgenda(cfg.agenda[day] || []);
  const minutes = useMemo(() => nowMinutes(), [tick]);

  let nowIdx = -1;
  let nextIdx = -1;
  if (cfg.nowHighlight[day]) {
    items.forEach((it, i) => {
      const s = toMin(it.time);
      const e = i < items.length - 1 ? toMin(items[i + 1].time) : s + 30;
      if (s != null && minutes >= s && minutes < e) nowIdx = i;
    });
    nextIdx = items.findIndex((it) => toMin(it.time) > minutes);
  }

  function setDay(next) {
    patchUi({ agendaDay: next });
    setTimeout(() => document.getElementById(`tab-${next}`)?.focus(), 0);
  }

  function onKey(e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    setDay(day === 'day1' ? 'day2' : 'day1');
  }

  return (
    <Box>
      <PageTitle extra={cfg.agendaPublishedAt ? <Text fontSize="sm" color="brand.muted">Last published {fmtTs(cfg.agendaPublishedAt)}</Text> : null}>
        Agenda
      </PageTitle>
      <Flex role="tablist" aria-label="Workshop day" bg="#E6EAEE" p="4px" borderRadius="12px" mb={3.5} gap={1.5}>
        {['day1', 'day2'].map((d) => {
          const selected = day === d;
          return (
            <Button
              key={d}
              id={`tab-${d}`}
              role="tab"
              aria-selected={selected}
              aria-controls="agenda-list"
              flex="1"
              minH="48px"
              borderRadius="9px"
              variant="ghost"
              fontWeight="600"
              color={selected ? 'brand.greenD' : 'brand.muted'}
              bg={selected ? 'white' : 'transparent'}
              boxShadow={selected ? '0 1px 3px rgba(0,0,0,.12)' : 'none'}
              onClick={() => setDay(d)}
              onKeyDown={onKey}
            >
              {d === 'day1' ? 'Day 1' : 'Day 2'}
            </Button>
          );
        })}
      </Flex>
      <Box as="ol" id="agenda-list" role="tabpanel" aria-labelledby={`tab-${day}`} listStyleType="none" m={0} p={0} display="grid" gap={2.5}>
        {items.length ? items.map((it, i) => {
          const key = catKey(it.cat);
          const style = CAT_STYLES[key] || { border: '#D5DBE2' };
          const now = i === nowIdx;
          const next = i === nextIdx;
          return (
            <Flex
              as="li"
              key={it.id || `${it.time}-${it.title}`}
              bg={now ? '#F5FBF8' : 'white'}
              border="1px solid"
              borderColor="brand.line"
              borderLeft="6px solid"
              borderLeftColor={style.border}
              borderRadius="12px"
              p={3.5}
              gap={3}
              align="flex-start"
              boxShadow={now ? '0 0 0 3px #008A45' : next ? '0 0 0 2px #234A99' : 'none'}
              aria-current={now ? 'time' : undefined}
            >
              <Text fontWeight="800" fontVariantNumeric="tabular-nums" minW="64px">{it.time}</Text>
              <Box>
                <Text fontWeight="600" mb={1}>
                  {it.title}
                  {now ? <Box as="span" ml={2} fontSize="xs" fontWeight="800" bg="brand.green" color="white" px={2} py="2px" borderRadius="full" verticalAlign="middle">Happening now</Box> : null}
                  {next ? <Box as="span" ml={2} fontSize="xs" fontWeight="800" bg="brand.blue" color="white" px={2} py="2px" borderRadius="full" verticalAlign="middle">Up next</Box> : null}
                </Text>
                <CatPill cat={it.cat} />
              </Box>
            </Flex>
          );
        }) : <Box as="li" className="card"><Text color="brand.muted">No activities yet.</Text></Box>}
      </Box>
    </Box>
  );
}
