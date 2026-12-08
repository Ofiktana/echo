import { useState } from 'react';
import { Box, Button, Flex, Grid, Heading, Input, Text, Textarea } from '@chakra-ui/react';
import { useApp } from '../context/AppContext';
import { blankAnswer, clone, plural, uid } from '../utils/helpers';
import { isVague } from '../utils/helpers';
import { ErrBox, LockedCard, Muted, PageTitle, Panel, PersonSelect, PreviewNote, useErrorScroll } from './ui';

export function validateCase(answer, patterns) {
  const a = answer || blankAnswer();
  const msgs = [];
  const miss = patterns.filter((p) => !a.patterns[p.id]).length;
  if (miss) msgs.push(`Answer Yes or No for ${plural(miss, 'more pattern')}.`);
  if (a.causes.length < 3) msgs.push(`Pick at least 3 root causes (you have ${a.causes.length}).`);
  if (a.causes.length > 5) msgs.push('Pick no more than 5 root causes.');
  if (!a.control.trim()) msgs.push('Add the 2027 control that would have prevented this.');
  if (!a.owner) msgs.push('Choose an owner for the control.');
  if (!a.trigger.trim()) msgs.push('Add an early-warning trigger.');
  return msgs;
}

function answerOf(user, cid) {
  const draft = user.b1 || { step: 0, answers: {} };
  return draft.answers?.[cid] || blankAnswer();
}

export default function Breakout1() {
  const { cfg, user, me, isAdmin, updateUser, addItem, toast } = useApp();
  const { cases, patterns, causes } = cfg.b1;
  const [errors, setErrors] = useState([]);
  const setErrNode = useErrorScroll(errors);
  const released = !!cfg.released.b1;

  if (!released && !isAdmin) {
    return <LockedCard title="Breakout 1 isn't open yet">Your facilitator will release this section when it's time. It will appear here automatically – no need to refresh.</LockedCard>;
  }

  const draft = user.b1 || { step: 0, answers: {} };
  const step = cases.length ? Math.min(draft.step || 0, cases.length - 1) : 0;
  const current = cases[step];
  const answer = current ? answerOf(user, current.id) : blankAnswer();

  function mutate(cid, fn) {
    updateUser((u) => {
      if (!u.b1) u.b1 = { step: 0, answers: {} };
      if (!u.b1.answers[cid]) u.b1.answers[cid] = blankAnswer();
      fn(u.b1.answers[cid], u.b1);
    });
  }

  function next() {
    const errs = validateCase(answer, patterns);
    if (errs.length) { setErrors(errs); return; }
    const nextStep = step + 1;
    updateUser((u) => {
      if (!u.b1) u.b1 = { step: 0, answers: {} };
      u.b1.step = nextStep;
    });
    setErrors([]);
    window.scrollTo(0, 0);
    toast(`Case ${nextStep} saved – on to ${cases[nextStep].name}`);
  }

  function back() {
    if (step <= 0) return;
    updateUser((u) => { if (u.b1 && u.b1.step > 0) u.b1.step -= 1; });
    setErrors([]);
    window.scrollTo(0, 0);
  }

  function submit(e) {
    e.preventDefault();
    const firstBad = cases.findIndex((c) => validateCase(answerOf(user, c.id), patterns).length);
    if (firstBad >= 0) {
      if (firstBad !== step) {
        updateUser((u) => {
          if (!u.b1) u.b1 = { step: 0, answers: {} };
          u.b1.step = firstBad;
        });
        toast(`${cases[firstBad].name} still needs answers`);
      }
      setErrors(validateCase(answerOf(user, cases[firstBad].id), patterns));
      return;
    }
    const answers = {};
    cases.forEach((c) => { answers[c.id] = clone(answerOf(user, c.id)); });
    addItem('b1', { id: uid('b1'), author: me, ts: Date.now(), answers });
    updateUser((u) => {
      u.b1 = { step: 0, answers: {} };
      u.b1Thanks = true;
    });
    setErrors([]);
    window.scrollTo(0, 0);
    toast('Breakout 1 submitted – thank you!');
  }

  const pct = cases.length ? Math.round(((step + 1) / cases.length) * 100) : 0;
  const nCauses = answer.causes.length;

  return (
    <Box>
      {!released && isAdmin ? <PreviewNote>🔒 Breakout 1 is locked for participants. You are previewing as Admin.</PreviewNote> : null}
      <PageTitle>Breakout 1 – From Recurring Patterns to Root Causes</PageTitle>
      <Muted>Debate in your group of 2–3, then submit your own answers. Complete all {cases.length} cases – patterns only show as recurring across the full set. Your draft saves automatically.</Muted>
      {user.b1Thanks ? (
        <Panel textAlign="center" py={10}>
          <Text fontSize="5xl" aria-hidden="true">🙏</Text>
          <Heading as="h2" size="lg" mb={2}>Thank you, {me}!</Heading>
          <Text mb={4}>Your answers for all {cases.length} cases have been submitted.</Text>
          <Button variant="primary" onClick={() => updateUser((u) => { u.b1Thanks = false; u.b1 = { step: 0, answers: {} }; })}>Submit another response</Button>
        </Panel>
      ) : null}
      {!user.b1Thanks && !cases.length ? <Panel>No case studies configured yet.</Panel> : null}
      {!user.b1Thanks && current ? (
        <>
          <Panel mb={3.5}>
            <Flex justify="space-between" fontSize="sm" mb={2}>
              <Text as="b">Case {step + 1} of {cases.length}</Text>
              <Text color="brand.muted">{pct}%</Text>
            </Flex>
            <Box role="progressbar" aria-label="Breakout 1 progress" aria-valuemin={1} aria-valuemax={cases.length} aria-valuenow={step + 1} h="10px" bg="#E1E6EB" borderRadius="full" overflow="hidden">
              <Box h="100%" w={`${pct}%`} bg="brand.green" transition="width .25s" />
            </Box>
            <Flex as="ol" listStyleType="none" p={0} m={0} mt={2.5} gap={2} justify="center">
              {cases.map((cs, i) => {
                const ok = !validateCase(answerOf(user, cs.id), patterns).length;
                const cur = i === step;
                return (
                  <Box
                    as="li"
                    key={cs.id}
                    w="14px"
                    h="14px"
                    borderRadius="full"
                    bg={cur ? 'white' : ok ? 'brand.green' : '#C6CED6'}
                    border="2px solid"
                    borderColor={cur ? 'brand.blue' : 'transparent'}
                    aria-label={`Case ${i + 1}: ${cs.name}${ok ? ', complete' : ''}${cur ? ', current' : ''}`}
                  />
                );
              })}
            </Flex>
          </Panel>
          <form onSubmit={submit} noValidate>
            <Flex direction="column" gap={3.5}>
              <Panel as="section" aria-labelledby="case-h">
                <Heading as="h2" id="case-h" size="md" mb={2}>{current.name}</Heading>
                <Text mb={2}>{current.summary}</Text>
                <Box as="dl" display="grid" gridTemplateColumns="auto 1fr" gap="4px 12px" fontSize="sm">
                  <Text as="dt" fontWeight="700" color="brand.muted">Committed</Text>
                  <Text as="dd">{current.committed}</Text>
                  <Text as="dt" fontWeight="700" color="brand.muted">Current status</Text>
                  <Text as="dd">{current.status}</Text>
                </Box>
              </Panel>
              <Panel as="section">
                <Box as="fieldset" border="0" p={0} m={0}>
                  <Text as="legend" fontWeight="700" mb={2}>A. Which recurring patterns apply to this case?</Text>
                  {patterns.map((p) => (
                    <Flex key={p.id} role="radiogroup" aria-labelledby={`pt-${p.id}`} gap={3} align="center" justify="space-between" wrap="wrap" py={2.5} borderBottom="1px solid" borderColor="brand.line" _last={{ borderBottom: 0 }}>
                      <Text id={`pt-${p.id}`} flex="1 1 240px" fontWeight="500">{p.text}</Text>
                      <Flex border="1.5px solid" borderColor="#AEB8C3" borderRadius="12px" overflow="hidden">
                        {['yes', 'no'].map((val, idx) => {
                          const on = answer.patterns[p.id] === val;
                          return (
                            <Button
                              key={val}
                              type="button"
                              role="radio"
                              aria-checked={on}
                              minW="72px"
                              borderRadius={0}
                              borderLeft={idx ? '1.5px solid' : undefined}
                              borderColor="#AEB8C3"
                              bg={on ? (val === 'yes' ? 'brand.green' : 'brand.blue') : 'white'}
                              color={on ? 'white' : 'brand.ink'}
                              _hover={{ bg: on ? (val === 'yes' ? 'brand.greenD' : '#1a3878') : 'gray.50' }}
                              onClick={() => mutate(current.id, (a) => { a.patterns[p.id] = val; })}
                            >
                              {val === 'yes' ? 'Yes' : 'No'}
                            </Button>
                          );
                        })}
                      </Flex>
                    </Flex>
                  ))}
                </Box>
              </Panel>
              <Panel as="section">
                <Box as="fieldset" border="0" p={0}>
                  <Text as="legend" fontWeight="700" mb={2}>B. System root causes – pick your top 3 (max 5)</Text>
                  <Text id="cause-count" aria-live="polite" fontSize="sm" fontWeight="600" color={nCauses >= 3 ? 'brand.greenD' : 'brand.muted'} mb={2}>
                    {nCauses < 3
                      ? `${nCauses} selected – pick ${3 - nCauses} more`
                      : `${nCauses} selected ✓${nCauses === 5 ? ' (maximum reached)' : ` – you can add up to ${5 - nCauses} more`}`}
                  </Text>
                  <Flex wrap="wrap" gap={2}>
                    {causes.map((rc) => {
                      const on = answer.causes.includes(rc.id);
                      const disabled = !on && nCauses >= 5;
                      return (
                        <Box
                          as="label"
                          key={rc.id}
                          position="relative"
                          cursor={disabled ? 'not-allowed' : 'pointer'}
                          opacity={disabled ? 0.45 : 1}
                          borderRadius="full"
                          _focusWithin={{ outline: '3px solid', outlineColor: 'brand.blue', outlineOffset: '2px' }}
                        >
                          <input
                            type="checkbox"
                            value={rc.id}
                            checked={on}
                            disabled={disabled}
                            onChange={(e) => {
                              if (e.target.checked && answer.causes.length >= 5) {
                                toast('Maximum 5 root causes – untick one first.');
                                return;
                              }
                              mutate(current.id, (a) => {
                                if (e.target.checked) a.causes.push(rc.id);
                                else a.causes = a.causes.filter((x) => x !== rc.id);
                              });
                            }}
                            style={{ position: 'absolute', opacity: 0, width: 1, height: 1 }}
                          />
                          <Flex as="span" align="center" minH="48px" px={4} borderRadius="full" border="1.5px solid" borderColor={on ? 'brand.green' : '#AEB8C3'} bg={on ? 'brand.green' : 'white'} color={on ? 'white' : 'brand.ink'} fontWeight="500" userSelect="none">
                            {on ? '✓ ' : ''}{rc.text}
                          </Flex>
                        </Box>
                      );
                    })}
                  </Flex>
                </Box>
              </Panel>
              <Panel as="section">
                <Text as="label" htmlFor="b1-comment" display="block" fontWeight="600" mb={1.5}>
                  C. Specific causes, evidence or a pattern not on the list <Text as="span" color="brand.muted" fontWeight="500">(optional)</Text>
                </Text>
                <Textarea
                  id="b1-comment"
                  maxLength={600}
                  value={answer.comment}
                  placeholder="e.g. Barge contract still in tender when the March date was announced"
                  onChange={(e) => mutate(current.id, (a) => { a.comment = e.target.value; })}
                />
                <Box id="b1-nudge" aria-live="polite" mt={1.5} bg={isVague(answer.comment) ? 'brand.amberL' : 'transparent'} borderLeft={isVague(answer.comment) ? '4px solid' : undefined} borderColor="brand.amber" px={isVague(answer.comment) ? 3 : 0} py={isVague(answer.comment) ? 2 : 0} borderRadius="8px" fontSize="sm">
                  {isVague(answer.comment) ? '💡 Could you be more specific? Try naming what happened, when, and the evidence – e.g. "vendor quoted 32 weeks; order placed 6 weeks before start".' : ''}
                </Box>
              </Panel>
              <Panel as="section">
                <Heading as="h3" size="sm" mb={3}>D. Follow-through</Heading>
                <Text as="label" htmlFor="b1-control" display="block" fontWeight="600" mb={1.5}>Required 2027 control</Text>
                <Input id="b1-control" maxLength={160} value={answer.control} placeholder="e.g. Readiness gate before committing a date" onChange={(e) => mutate(current.id, (a) => { a.control = e.target.value; })} mb={3.5} />
                <Grid templateColumns={{ base: '1fr', md: '1fr 1fr' }} gap={3.5}>
                  <Box>
                    <Text as="label" htmlFor="b1-owner" display="block" fontWeight="600" mb={1.5}>Owner</Text>
                    <PersonSelect id="b1-owner" people={cfg.participants} value={answer.owner} onChange={(e) => mutate(current.id, (a) => { a.owner = e.target.value; })} />
                  </Box>
                  <Box>
                    <Text as="label" htmlFor="b1-trigger" display="block" fontWeight="600" mb={1.5}>Early-warning trigger</Text>
                    <Input id="b1-trigger" maxLength={160} value={answer.trigger} placeholder="e.g. Contract not awarded 12 weeks before start" onChange={(e) => mutate(current.id, (a) => { a.trigger = e.target.value; })} />
                  </Box>
                </Grid>
              </Panel>
              <ErrBox messages={errors} innerRef={setErrNode} />
              <Flex position="sticky" bottom={{ base: '84px', lg: 0 }} zIndex={5} gap={2.5} py={3} bgGradient="linear(to-t, brand.bg 65%, transparent)">
                <Button type="button" flex="1" onClick={back} isDisabled={step === 0}>← Back</Button>
                {step < cases.length - 1
                  ? <Button type="button" variant="primary" flex="1" onClick={next}>Next case →</Button>
                  : <Button type="submit" variant="primary" flex="1">Submit all {cases.length} cases ✓</Button>}
              </Flex>
            </Flex>
          </form>
        </>
      ) : null}
    </Box>
  );
}
