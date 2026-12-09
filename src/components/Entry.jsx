import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Button, Flex, FormControl, FormLabel, Heading, Input, Select, Text,
} from '@chakra-ui/react';
import { ADMIN_PIN, LOCKOUT_MS, MAX_PIN_FAILS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { isPin } from '../utils/helpers';
import { EchoMark } from './ui';

export default function Entry() {
  const { cfg, hasPin, checkPin, checkAdminPin, setPin, signIn, toast } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('participant');
  const [name, setName] = useState('');
  const [pin, setPinValue] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState('');
  const [fails, setFails] = useState(0);
  const [lockUntil, setLockUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const locked = now < lockUntil;
  const returning = !!(name && hasPin(name));

  useEffect(() => {
    if (!locked) return undefined;
    const t = setTimeout(() => setNow(Date.now()), lockUntil - Date.now() + 80);
    return () => clearTimeout(t);
  }, [locked, lockUntil]);

  useEffect(() => {
    const id = mode === 'admin' ? 'adm-pin' : 'entry-name';
    document.getElementById(id)?.focus();
  }, [mode]);

  useEffect(() => {
    if (mode === 'participant' && name) document.getElementById('pin1')?.focus();
  }, [name, mode]);

  function pinFailed() {
    const next = fails + 1;
    if (next >= MAX_PIN_FAILS) {
      setFails(0);
      setLockUntil(Date.now() + LOCKOUT_MS);
      setNow(Date.now());
      setError(`Too many incorrect attempts. Please wait ${LOCKOUT_MS / 1000} seconds and try again.`);
      return;
    }
    setFails(next);
    setError(`That PIN doesn't match. Please try again (${MAX_PIN_FAILS - next} attempts left).`);
    setPinValue('');
  }

  function onName(e) {
    setName(e.target.value);
    setPinValue('');
    setPin2('');
    setError('');
  }

  function submitParticipant(e) {
    e.preventDefault();
    if (Date.now() < lockUntil) return;
    if (!name || !cfg.participants.includes(name)) {
      setError('Please select your name from the list.');
      document.getElementById('entry-name')?.focus();
      return;
    }
    if (hasPin(name)) {
      if (!isPin(pin)) {
        setError('Please enter your 4-digit PIN.');
        document.getElementById('pin1')?.focus();
        return;
      }
      if (!checkPin(name, pin)) {
        pinFailed();
        document.getElementById('pin1')?.focus();
        return;
      }
    } else {
      if (!isPin(pin)) {
        setError('Your PIN must be exactly 4 digits (numbers only).');
        setPinValue('');
        document.getElementById('pin1')?.focus();
        return;
      }
      if (pin !== pin2) {
        setError("The two PINs don't match. Please re-enter the confirmation.");
        setPin2('');
        document.getElementById('pin2')?.focus();
        return;
      }
      setPin(name, pin);
    }
    setFails(0);
    signIn(name, false);
    toast(`Welcome, ${name}!`);
    navigate('/agenda');
  }

  function submitAdmin(e) {
    e.preventDefault();
    if (Date.now() < lockUntil) return;
    if (!isPin(pin)) {
      setError('Please enter the 4-digit Admin PIN.');
      setPinValue('');
      document.getElementById('adm-pin')?.focus();
      return;
    }
    if (!checkAdminPin(pin)) {
      pinFailed();
      document.getElementById('adm-pin')?.focus();
      return;
    }
    setFails(0);
    signIn('Admin', true);
    toast('Signed in as Admin');
    navigate('/admin/settings/sessions');
  }

  return (
    <Flex
      as="main"
      id="main"
      minH="100vh"
      align="center"
      justify="center"
      p={5}
      position="relative"
      bgGradient="linear(160deg, #008A45 0%, #0b5f36 55%, #234A99 100%)"
      _before={{
        content: '""',
        position: 'absolute',
        inset: 0,
        bgImage: 'radial-gradient(circle at 18% 18%, rgba(255,255,255,.16), transparent 36%), radial-gradient(circle at 82% 78%, rgba(240,90,40,.28), transparent 32%)',
      }}
    >
      <Box position="relative" w="full" maxW="440px" bg="white" borderRadius="22px" overflow="hidden" boxShadow="0 24px 60px rgba(0,0,0,.28)">
        <Box h="8px" bgGradient="linear(to-r, #008A45 0% 20%, #F05A28 20% 40%, #234A99 40% 60%, #FFB719 60% 80%, #50B7B2 80% 100%)" />
        <Box p={{ base: 5, sm: 7 }}>
          <EchoMark size={56} />
          {mode === 'admin' ? (
            <>
              <Heading as="h1" size="lg" display="flex" alignItems="center" gap={3} mt={3} mb={4}>
                <Box w="6px" h="1.05em" borderRadius="full" bg="brand.orange" />
                Admin sign-in
              </Heading>
              <form onSubmit={submitAdmin} noValidate>
                <FormControl mb={3}>
                  <FormLabel htmlFor="adm-pin">Admin PIN</FormLabel>
                  <Input id="adm-pin" className="pin" type="password" inputMode="numeric" pattern="[0-9]*" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPinValue(e.target.value)} letterSpacing="0.4em" fontSize="xl" maxW="180px" required aria-describedby="adm-hint" />
                  {/* <Text id="adm-hint" fontSize="sm" color="brand.muted" mt={1}>
                    4 digits.{(cfg.adminPin || ADMIN_PIN) === ADMIN_PIN ? ' Demo PIN: 1234.' : ''}
                  </Text> */}
                </FormControl>
                <Text id="entry-err" color="brand.redD" fontWeight="700" fontSize="sm" role="alert" minH={error ? 'auto' : 0}>{error}</Text>
                <Button type="submit" variant="primary" w="full" mt={2} isDisabled={locked}>Sign in as Admin</Button>
              </form>
              <Text textAlign="center" mt={2}>
                <Button variant="link" color="brand.blue" minH="48px" onClick={() => { setMode('participant'); setName(''); setPinValue(''); setPin2(''); setError(''); }}>← Back to participant sign-in</Button>
              </Text>
            </>
          ) : (
            <>
              <Heading as="h1" size="lg" display="flex" alignItems="center" gap={3} mt={3}>
                <Box w="6px" h="1.05em" borderRadius="full" bg="brand.orange" />
                Echo
              </Heading>
              <Text color="brand.muted" mb={4}>Leadership Offsite · 2027 Delivery Readiness</Text>
              <form onSubmit={submitParticipant} noValidate>
                <FormControl mb={3}>
                  <FormLabel htmlFor="entry-name">Your display name</FormLabel>
                  <Select id="entry-name" value={name} onChange={onName} required>
                    <option value="">Select your name…</option>
                    {cfg.participants.map((p) => <option key={p} value={p}>{p}</option>)}
                  </Select>
                  <Text fontSize="sm" color="brand.muted" mt={1}>Your name is shown on everything you post.</Text>
                </FormControl>
                {name && returning ? (
                  <>
                    <Box bg="brand.greenL" borderRadius="10px" px={3} py={2.5} mb={3} fontSize="sm">
                      👋 Welcome back, <b>{name}</b>. Enter your PIN.
                    </Box>
                    <FormControl mb={3}>
                      <FormLabel htmlFor="pin1">Your 4-digit PIN</FormLabel>
                      <Input id="pin1" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPinValue(e.target.value)} letterSpacing="0.4em" fontSize="xl" maxW="180px" required />
                      <Text fontSize="sm" color="brand.muted" mt={1}>Forgotten it? Ask the facilitator to reset your PIN.</Text>
                    </FormControl>
                  </>
                ) : null}
                {name && !returning ? (
                  <>
                    <Box bg="brand.greenL" borderRadius="10px" px={3} py={2.5} mb={3} fontSize="sm">
                      ✨ First time here, <b>{name}</b>? Create a 4-digit PIN. You'll use it every time you sign in.
                    </Box>
                    <FormControl mb={3}>
                      <FormLabel htmlFor="pin1">Create PIN</FormLabel>
                      <Input id="pin1" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin} onChange={(e) => setPinValue(e.target.value)} letterSpacing="0.4em" fontSize="xl" maxW="180px" required />
                    </FormControl>
                    <FormControl mb={3}>
                      <FormLabel htmlFor="pin2">Confirm PIN</FormLabel>
                      <Input id="pin2" type="password" inputMode="numeric" maxLength={4} autoComplete="off" value={pin2} onChange={(e) => setPin2(e.target.value)} letterSpacing="0.4em" fontSize="xl" maxW="180px" required />
                    </FormControl>
                  </>
                ) : null}
                <Text color="brand.redD" fontWeight="700" fontSize="sm" role="alert">{error}</Text>
                <Button type="submit" variant="primary" w="full" mt={2} isDisabled={!name || locked}>{returning || !name ? 'Sign in' : 'Create PIN & sign in'}</Button>
              </form>
              <Flex justify="flex-end" mt={2}>
                <Button variant="link" color="brand.muted" fontSize="sm" minH="48px" onClick={() => { setMode('admin'); setName(''); setPinValue(''); setPin2(''); setError(''); }}>Admin</Button>
              </Flex>
            </>
          )}
        </Box>
      </Box>
    </Flex>
  );
}
