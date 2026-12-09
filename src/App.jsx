import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Flex, Spinner, Text } from '@chakra-ui/react';
import { useApp } from './context/AppContext';
import Shell from './components/Shell';
import Entry from './components/Entry';
import AgendaView from './components/AgendaView';
import Day1View from './components/Day1View';
import Day2View from './components/Day2View';
import AdminView from './components/AdminView';
import Projector from './components/Projector';

function AdminOnly({ children }) {
  const { isAdmin } = useApp();
  if (!isAdmin) return <Navigate to="/agenda" replace />;
  return children;
}

function SignedInApp() {
  const { ui } = useApp();
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/agenda" replace />} />
        <Route path="/agenda" element={<AgendaView />} />
        <Route path="/day1" element={<Navigate to="/day1/breakout1" replace />} />
        <Route path="/day1/:sub" element={<Day1View />} />
        <Route path="/day2" element={<Day2View />} />
        <Route path="/admin" element={<AdminOnly><Navigate to="/admin/settings/sessions" replace /></AdminOnly>} />
        <Route path="/admin/settings" element={<AdminOnly><Navigate to="/admin/settings/sessions" replace /></AdminOnly>} />
        <Route path="/admin/settings/:sub" element={<AdminOnly><AdminView /></AdminOnly>} />
        <Route path="/admin/results" element={<AdminOnly><Navigate to="/admin/results/day1/breakout1" replace /></AdminOnly>} />
        <Route path="/admin/results/day1" element={<AdminOnly><Navigate to="/admin/results/day1/breakout1" replace /></AdminOnly>} />
        <Route path="/admin/results/day1/:sub" element={<AdminOnly><AdminView /></AdminOnly>} />
        <Route path="/admin/results/day2" element={<AdminOnly><AdminView /></AdminOnly>} />
        <Route path="*" element={<Navigate to="/agenda" replace />} />
      </Routes>
      {ui.projector ? <Projector /> : null}
    </Shell>
  );
}

export default function App() {
  const { session, db, dbError } = useApp();
  const location = useLocation();
  if (dbError && !db) {
    return (
      <Flex minH="100vh" align="center" justify="center" p={6}>
        <Text maxW="420px" textAlign="center">{dbError}</Text>
      </Flex>
    );
  }
  if (!db) {
    return (
      <Flex minH="100vh" align="center" justify="center">
        <Spinner color="brand.green" size="lg" />
      </Flex>
    );
  }
  if (!session.name) return <Entry key={location.pathname} />;
  return <SignedInApp />;
}
