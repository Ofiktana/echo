import { Navigate, useLocation } from 'react-router-dom';
import { Box, Button, Flex } from '@chakra-ui/react';
import { LuChartColumn, LuSettings } from 'react-icons/lu';
import { Link as RouterLink } from 'react-router-dom';
import { SETTINGS_TABS } from '../data/constants';
import { Crumb, PageTitle, SubNav } from './ui';
import { ResultsChrome, resultsMeta } from './ResultsView';
import {
  AgendaPane, ContentPane, DataPane, GroupsPane, ParticipantsPane, RoomsPane, SessionsPane,
} from './admin/SettingsPanes';

const PANES = {
  sessions: SessionsPane,
  agenda: AgendaPane,
  participants: ParticipantsPane,
  content: ContentPane,
  groups: GroupsPane,
  rooms: RoomsPane,
  data: DataPane,
};

export default function AdminView() {
  const { pathname } = useLocation();
  const results = pathname.startsWith('/admin/results');
  const parts = pathname.split('/').filter(Boolean);
  const settingsSub = parts[2];

  if (!results && !PANES[settingsSub]) return <Navigate to="/admin/settings/sessions" replace />;
  if (results && pathname.startsWith('/admin/results/day1')) {
    const sub = parts[3];
    if (sub && !['breakout1', 'breakout2', 'postcards'].includes(sub)) {
      return <Navigate to="/admin/results/day1/breakout1" replace />;
    }
  }

  const settingsLabel = (SETTINGS_TABS.find((t) => t.slug === settingsSub) || SETTINGS_TABS[0]).label;
  const Pane = PANES[settingsSub] || SessionsPane;

  return (
    <Box className="adm">
      <PageTitle>Admin</PageTitle>
      <Flex as="nav" aria-label="Admin sections" borderBottom="2px solid" borderColor="brand.line" mb={3} gap={1}>
        <Button
          as={RouterLink}
          to="/admin/settings/sessions"
          variant="ghost"
          minH="52px"
          borderRadius="0"
          borderBottom="3px solid"
          borderColor={results ? 'transparent' : 'brand.green'}
          mb="-2px"
          color={results ? 'brand.muted' : 'brand.greenD'}
          fontWeight="700"
          leftIcon={<LuSettings />}
          aria-current={results ? undefined : 'page'}
        >
          Settings
        </Button>
        <Button
          as={RouterLink}
          to="/admin/results/day1/breakout1"
          variant="ghost"
          minH="52px"
          borderRadius="0"
          borderBottom="3px solid"
          borderColor={results ? 'brand.green' : 'transparent'}
          mb="-2px"
          color={results ? 'brand.greenD' : 'brand.muted'}
          fontWeight="700"
          leftIcon={<LuChartColumn />}
          aria-current={results ? 'page' : undefined}
        >
          Results
        </Button>
      </Flex>
      <Crumb>{results ? resultsMeta(pathname).title : `Settings / ${settingsLabel}`}</Crumb>
      {results ? <ResultsChrome /> : (
        <>
          <SubNav
            label="Settings sections"
            items={SETTINGS_TABS.map((t) => ({
              to: `/admin/settings/${t.slug}`,
              label: t.label,
              current: t.slug === settingsSub,
            }))}
          />
          <Pane />
        </>
      )}
    </Box>
  );
}
