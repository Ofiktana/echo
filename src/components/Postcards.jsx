import { useState } from 'react';
import { Box, Button, Flex, Grid, Heading, Input, Text, Textarea } from '@chakra-ui/react';
import { LuProjector } from 'react-icons/lu';
import { useApp } from '../context/AppContext';
import { sameName, uid } from '../utils/helpers';
import { ErrBox, LockedCard, Muted, PageTitle, PreviewNote, Postcard, useErrorScroll } from './ui';

function blankCard(name) {
  return { name, behaviour: '', differently: '', need: '', editId: null };
}

export default function Postcards() {
  const { cfg, data, ui, patchUi, me, isAdmin, addItem, updateItem, toast } = useApp();
  const released = !!cfg.released.postcards;
  const [errors, setErrors] = useState([]);
  const setErrNode = useErrorScroll(errors);
  if (!released && !isAdmin) {
    return <LockedCard title="Commitment postcards isn't open yet">Your facilitator will release this section when it's time. It will appear here automatically – no need to refresh.</LockedCard>;
  }
  const form = ui.pcForm || blankCard(isAdmin ? '' : me);
  const cards = data.postcards.slice().sort((a, b) => b.ts - a.ts);

  function write(next) {
    patchUi({ pcForm: next });
  }

  function submit(e) {
    e.preventDefault();
    const miss = [];
    if (!form.name.trim()) miss.push('Add your name.');
    if (!form.behaviour.trim()) miss.push('Describe one behaviour that undermined delivery.');
    if (!form.differently.trim()) miss.push('Say what you will do differently from Monday.');
    if (!form.need.trim()) miss.push('Say what you need from the team.');
    if (miss.length) { setErrors(miss); return; }
    const payload = {
      name: form.name.trim(),
      behaviour: form.behaviour.trim(),
      differently: form.differently.trim(),
      need: form.need.trim(),
      ts: Date.now(),
    };
    if (form.editId) {
      updateItem('postcards', form.editId, payload);
      toast('Postcard updated');
    } else {
      addItem('postcards', { id: uid('pc'), author: me, ...payload });
      toast('Postcard pinned to the wall');
    }
    patchUi({ pcForm: null });
    setErrors([]);
  }

  function edit(card) {
    if (!sameName(card.author, me)) return;
    write({ name: card.name, behaviour: card.behaviour, differently: card.differently, need: card.need, editId: card.id });
    window.scrollTo(0, 0);
    setTimeout(() => document.getElementById('pc-behaviour')?.focus(), 30);
  }

  return (
    <Box>
      {!released && isAdmin ? <PreviewNote>🔒 Commitment postcards is locked for participants. You are previewing as Admin.</PreviewNote> : null}
      <PageTitle>Commitment postcards</PageTitle>
      <Muted>Write a postcard to the team. Text only – no photos, to protect privacy.</Muted>
      <Box as="form" onSubmit={submit} noValidate mb={5} bg="#FFFDF7" border="1px solid #E8DDC4" borderRadius="8px" p={5} position="relative" backgroundImage="repeating-linear-gradient(transparent 0 31px, #EFE6D2 31px 32px)" boxShadow="0 8px 18px rgba(80,60,20,.08)">
        <Flex position="absolute" top="14px" right="14px" w="56px" h="64px" border="2px dashed" borderColor="brand.orange" borderRadius="4px" align="center" justify="center" fontWeight="800" color="#8f2c09" bg="white" fontSize="sm">2027</Flex>
        <Heading as="h2" size="md" pr="70px" mb={3}>{form.editId ? 'Edit your postcard' : 'My commitment'}</Heading>
        <Box maxW="340px" mb={3}>
          <Text as="label" htmlFor="pc-name" display="block" fontWeight="600" mb={1.5}>Name</Text>
          <Input id="pc-name" maxLength={40} value={form.name} onChange={(e) => write({ ...form, name: e.target.value })} bg="white" />
        </Box>
        <CardField id="pc-behaviour" label="One behaviour in my area that undermined delivery in 2026" value={form.behaviour} onChange={(v) => write({ ...form, behaviour: v })} />
        <CardField id="pc-differently" label="One thing I will personally do differently from Monday" value={form.differently} onChange={(v) => write({ ...form, differently: v })} />
        <CardField id="pc-need" label="What I need from this team to do it" value={form.need} onChange={(v) => write({ ...form, need: v })} />
        <ErrBox messages={errors} innerRef={setErrNode} />
        <Flex gap={2} wrap="wrap">
          <Button type="submit" variant="primary">{form.editId ? 'Save postcard' : 'Post my postcard'}</Button>
          {form.editId ? <Button type="button" onClick={() => { patchUi({ pcForm: null }); setErrors([]); }}>Cancel edit</Button> : null}
        </Flex>
      </Box>
      <Flex justify="space-between" align="center" wrap="wrap" gap={3} mb={3}>
        <Heading as="h2" size="md">The wall ({cards.length})</Heading>
        <Button variant="blue" leftIcon={<LuProjector />} onClick={() => patchUi({ projector: 'postcards' })}>Projector view</Button>
      </Flex>
      {cards.length ? (
        <Grid templateColumns="repeat(auto-fill, minmax(260px, 1fr))" gap={3.5}>
          {cards.map((card) => (
            <Postcard key={card.id} card={card} onEdit={sameName(card.author, me) ? () => edit(card) : null} />
          ))}
        </Grid>
      ) : <Text color="brand.muted">No postcards yet.</Text>}
    </Box>
  );
}

function CardField({ id, label, value, onChange }) {
  return (
    <Box mb={3}>
      <Text as="label" htmlFor={id} display="block" fontWeight="600" mb={1.5}>{label}</Text>
      <Textarea id={id} maxLength={240} rows={2} value={value} onChange={(e) => onChange(e.target.value)} bg="white" />
    </Box>
  );
}
