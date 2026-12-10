import { useState } from 'react';
import { Box, Button, Flex, Heading, Input, Text, Textarea } from '@chakra-ui/react';
import { useApp } from '../context/AppContext';
import { uid } from '../utils/helpers';
import { ErrBox, LockedCard, Muted, PageTitle, PreviewNote, useErrorScroll } from './ui';

function blankCard(name) {
  return { name, behaviour: '', differently: '', need: '' };
}

export default function Postcards() {
  const { cfg, ui, patchUi, me, isAdmin, addItem, toast } = useApp();
  const released = !!cfg.released.postcards;
  const [errors, setErrors] = useState([]);
  const setErrNode = useErrorScroll(errors);
  if (!released && !isAdmin) {
    return <LockedCard title="Commitment postcards isn't open yet">Your facilitator will release this section when it's time. It will appear here automatically – no need to refresh.</LockedCard>;
  }
  const form = ui.pcForm || blankCard(isAdmin ? '' : me);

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
    addItem('postcards', {
      id: uid('pc'),
      author: me,
      name: form.name.trim(),
      behaviour: form.behaviour.trim(),
      differently: form.differently.trim(),
      need: form.need.trim(),
      ts: Date.now(),
    });
    toast('Postcard saved');
    patchUi({ pcForm: null });
    setErrors([]);
  }

  return (
    <Box>
      {!released && isAdmin ? <PreviewNote>🔒 Commitment postcards is locked for participants. You are previewing as Admin.</PreviewNote> : null}
      <PageTitle>Commitment postcards</PageTitle>
      <Muted>Write a postcard to the team. Text only – no photos, to protect privacy.</Muted>
      <Box as="form" onSubmit={submit} noValidate bg="#FFFDF7" border="1px solid #E8DDC4" borderRadius="8px" p={5} position="relative" backgroundImage="repeating-linear-gradient(transparent 0 31px, #EFE6D2 31px 32px)" boxShadow="0 8px 18px rgba(80,60,20,.08)">
        <Flex position="absolute" top="14px" right="14px" w="56px" h="64px" border="2px dashed" borderColor="brand.orange" borderRadius="4px" align="center" justify="center" fontWeight="800" color="#8f2c09" bg="white" fontSize="sm">2027</Flex>
        <Heading as="h2" size="md" pr="70px" mb={3}>My commitment</Heading>
        <Box maxW="340px" mb={3}>
          <Text as="label" htmlFor="pc-name" display="block" fontWeight="600" mb={1.5}>Name</Text>
          <Input id="pc-name" maxLength={40} value={form.name} onChange={(e) => write({ ...form, name: e.target.value })} bg="white" />
        </Box>
        <CardField id="pc-behaviour" label="One behaviour in my area that undermined delivery in 2026" value={form.behaviour} onChange={(v) => write({ ...form, behaviour: v })} />
        <CardField id="pc-differently" label="One thing I will personally do differently from Monday" value={form.differently} onChange={(v) => write({ ...form, differently: v })} />
        <CardField id="pc-need" label="What I need from this team to do it" value={form.need} onChange={(v) => write({ ...form, need: v })} />
        <ErrBox messages={errors} innerRef={setErrNode} />
        <Button type="submit" variant="primary">Post my postcard</Button>
      </Box>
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
