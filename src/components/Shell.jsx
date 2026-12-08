import { useEffect } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Box, Button, Flex, Menu, MenuButton, MenuItem, MenuList, Text, useMediaQuery, VisuallyHidden,
} from '@chakra-ui/react';
import { LuCalendarDays, LuClipboardList, LuDoorOpen, LuSettings } from 'react-icons/lu';
import { DAY1_SUBS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { fmtTs, initials, joinList, myGroup, themeSetOf } from '../utils/helpers';
import { EchoMark } from './ui';

export default function Shell({ children }) {
  const { pathname } = useLocation();
  const [isDesktop] = useMediaQuery('(min-width: 900px)');

  useEffect(() => {
    const main = document.getElementById('main');
    if (main) main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <Box minH="100vh" pb={isDesktop ? 0 : '84px'}>
      <Button
        as="a"
        href="#main"
        position="absolute"
        left="-9999px"
        top="8px"
        bg="white"
        zIndex={200}
        _focus={{ left: '8px' }}
      >
        Skip to content
      </Button>
      <Flex
        as="header"
        position="sticky"
        top={0}
        zIndex={40}
        bg="white"
        borderBottom="3px solid"
        borderColor="brand.orange"
        boxShadow="0 4px 16px rgba(0,70,35,.1)"
        align="center"
        gap={3}
        px={4}
        minH="64px"
      >
        <Flex as={RouterLink} to="/agenda" align="center" gap={2.5} fontWeight="800" color="brand.greenD" aria-label="Echo home">
          <EchoMark size={36} />
          <Text display={{ base: 'none', sm: 'block' }}>Echo</Text>
        </Flex>
        {isDesktop ? <MainNav desktop /> : <Box flex="1" />}
        <Who />
      </Flex>
      <Banners />
      <Box as="main" id="main" tabIndex={-1} maxW="1100px" mx="auto" px={4} py={4} _focus={{ outline: 'none' }}>
        {children}
      </Box>
      {isDesktop ? null : (
        <Box position="fixed" left={0} right={0} bottom={0} zIndex={50} bg="white" borderTop="1px solid" borderColor="brand.line" pb="env(safe-area-inset-bottom)" boxShadow="0 -6px 20px rgba(16,24,40,.06)">
          <MainNav />
        </Box>
      )}
    </Box>
  );
}

function Who() {
  const { me, isAdmin, signOut, toast } = useApp();
  const navigate = useNavigate();
  function onSignOut() {
    signOut();
    navigate('/', { replace: true });
    window.scrollTo(0, 0);
    toast('You have signed out');
  }
  return (
    <Flex ml={isAdmin ? 'auto' : 'auto'} align="center" gap={2} minW={0}>
      {isAdmin ? (
        <Flex aria-label="Signed in as Admin" bg="brand.blue" color="white" borderRadius="full" h="36px" px={3.5} align="center" fontWeight="800" fontSize="sm" letterSpacing="0.02em">Admin</Flex>
      ) : (
        <>
          <Flex aria-hidden="true" bg="brand.greenD" color="white" borderRadius="full" minW="36px" h="36px" px={2} align="center" justify="center" fontWeight="800" fontSize="sm">{initials(me)}</Flex>
          <Text display={{ base: 'none', sm: 'block' }} fontWeight="600" maxW="140px" overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" title={me}>{me}</Text>
        </>
      )}
      <Button size="sm" variant="ghost" onClick={onSignOut}>Sign out</Button>
    </Flex>
  );
}

function MainNav({ desktop = false }) {
  const { pathname } = useLocation();
  const { cfg, isAdmin } = useApp();
  const day1Locked = DAY1_SUBS.every((s) => !cfg.released[s.key]);
  const onAgenda = pathname.startsWith('/agenda');
  const onDay1 = pathname.startsWith('/day1');
  const onDay2 = pathname.startsWith('/day2');
  const onAdmin = pathname.startsWith('/admin');

  return (
    <Flex as="nav" aria-label="Main menu" flex={desktop ? '0 1 auto' : 1} gap={desktop ? 1 : 0}>
      <NavTab to="/agenda" active={onAgenda} desktop={desktop} icon={<LuCalendarDays />} label="Agenda" />
      <Menu placement={desktop ? 'bottom-start' : 'top'} isLazy>
        <MenuButton
          as={Button}
          variant="ghost"
          flex="0 0 auto"
          flexShrink={0}
          minH={desktop ? '48px' : '68px'}
          h="auto"
          borderRadius="10px"
          color={onDay1 ? 'brand.greenD' : 'brand.muted'}
          fontWeight={onDay1 ? 700 : 600}
          bg={onDay1 && desktop ? 'brand.greenL' : 'transparent'}
          flexDirection="row"
          whiteSpace="nowrap"
          gap={desktop ? 1.5 : 1}
          fontSize={desktop ? 'md' : 'xs'}
          px={desktop ? 3.5 : 2}
          aria-current={onDay1 ? 'page' : undefined}
          position="relative"
          sx={{ '& > span': { display: 'inline-flex', alignItems: 'center', flexDirection: 'row', whiteSpace: 'nowrap', gap: '6px' } }}
          _before={!desktop && onDay1 ? {
            content: '""', position: 'absolute', top: 0, left: '18%', right: '18%', h: '3px', borderRadius: '0 0 3px 3px', bg: 'brand.green',
          } : undefined}
        >
          <Box fontSize={desktop ? 'md' : 'lg'} aria-hidden="true" flexShrink={0}><LuClipboardList /></Box>
          <Box as="span" whiteSpace="nowrap">
            Day 1
            {day1Locked ? <Box as="span" aria-hidden="true"> 🔒</Box> : null}
            {day1Locked ? <VisuallyHidden> (locked)</VisuallyHidden> : null}
            <Box as="span" aria-hidden="true"> ▾</Box>
          </Box>
        </MenuButton>
        <MenuList minW="220px" borderRadius="12px" py={1.5} zIndex={60}>
          {DAY1_SUBS.map((s) => {
            const current = pathname === `/day1/${s.slug}`;
            return (
              <MenuItem
                key={s.slug}
                as={RouterLink}
                to={`/day1/${s.slug}`}
                fontWeight="600"
                minH="48px"
                borderRadius="8px"
                mx={1}
                w="auto"
                bg={current ? 'brand.greenL' : 'transparent'}
                color={current ? 'brand.greenD' : 'brand.ink'}
                aria-current={current ? 'page' : undefined}
                justifyContent="space-between"
              >
                <span>{s.label}</span>
                {!cfg.released[s.key] ? <Box as="span" aria-hidden="true">🔒<VisuallyHidden> (locked)</VisuallyHidden></Box> : null}
              </MenuItem>
            );
          })}
        </MenuList>
      </Menu>
      <NavTab to="/day2" active={onDay2} desktop={desktop} icon={<LuDoorOpen />} label="Day 2" locked={!cfg.released.day2} />
      {isAdmin ? <NavTab to="/admin/settings/sessions" active={onAdmin} desktop={desktop} icon={<LuSettings />} label="Admin" /> : null}
    </Flex>
  );
}

function NavTab({ to, active, desktop, icon, label, locked }) {
  return (
    <Button
      as={RouterLink}
      to={to}
      variant="ghost"
      flex={desktop ? '0 0 auto' : 1}
      minH={desktop ? '48px' : '68px'}
      h="auto"
      borderRadius="10px"
      color={active ? 'brand.greenD' : 'brand.muted'}
      fontWeight={active ? 700 : 600}
      bg={active && desktop ? 'brand.greenL' : 'transparent'}
      flexDirection={desktop ? 'row' : 'column'}
      gap={desktop ? 1.5 : 0}
      fontSize={desktop ? 'md' : 'xs'}
      px={desktop ? 3.5 : 1}
      aria-current={active ? 'page' : undefined}
      position="relative"
      _hover={{ bg: 'brand.greenL', color: 'brand.greenD' }}
      _before={!desktop && active ? {
        content: '""', position: 'absolute', top: 0, left: '18%', right: '18%', h: '3px', borderRadius: '0 0 3px 3px', bg: 'brand.green',
      } : undefined}
    >
      <Box fontSize={desktop ? 'md' : 'lg'} aria-hidden="true">{icon}</Box>
      <Box as="span">
        {label}
        {locked ? <Box as="span" aria-hidden="true"> 🔒</Box> : null}
        {locked ? <VisuallyHidden> (locked)</VisuallyHidden> : null}
      </Box>
    </Button>
  );
}

function Banners() {
  const { cfg, user, me, updateUser, toast } = useApp();
  const group = myGroup(cfg, me);
  const set = group ? themeSetOf(cfg, group.setId) : null;
  const showAgenda = cfg.agendaPublishedAt && user.dismissAgenda !== cfg.agendaPublishedAt;
  const showGroup = !!(group && user.dismissGroups !== cfg.groupsPublishedAt);
  if (!showAgenda && !showGroup) return null;
  return (
    <>
      {showAgenda ? (
        <Flex role="region" aria-label="Agenda update" bg="brand.blueL" color="#14306b" gap={3} align="center" wrap="wrap" px={4} py={2.5} borderBottom="1px solid" borderColor="brand.line">
          <Text flex="1 1 260px" fontWeight="600">📣 Agenda updated ({fmtTs(cfg.agendaPublishedAt)}).</Text>
          <Button as={RouterLink} to="/agenda" size="sm">View agenda</Button>
          <Button size="sm" variant="ghost" aria-label="Dismiss agenda update" onClick={() => { updateUser((u) => { u.dismissAgenda = cfg.agendaPublishedAt; }); toast('Notification dismissed'); }}>Dismiss ✕</Button>
        </Flex>
      ) : null}
      {showGroup ? (
        <Flex role="region" aria-label="Group assignment" bg="brand.greenL" color="#064d27" gap={3} align="center" wrap="wrap" px={4} py={2.5} borderBottom="1px solid" borderColor="brand.line">
          <Text flex="1 1 260px" fontWeight="600">
            👥 You are in {group.name} ({set ? set.name : ''}). Your Breakout 2 themes: {set ? joinList(set.themes.map((t) => t.name)) : ''}.
          </Text>
          <Button as={RouterLink} to="/day1/breakout2" size="sm">Open Breakout 2</Button>
          <Button size="sm" variant="ghost" aria-label="Dismiss group notification" onClick={() => { updateUser((u) => { u.dismissGroups = cfg.groupsPublishedAt; }); toast('Notification dismissed'); }}>Dismiss ✕</Button>
        </Flex>
      ) : null}
    </>
  );
}
