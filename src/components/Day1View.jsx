import { Navigate, useParams } from 'react-router-dom';
import { DAY1_SUBS } from '../data/constants';
import { useApp } from '../context/AppContext';
import { Crumb, SubNav } from './ui';
import Breakout1 from './Breakout1';
import Breakout2 from './Breakout2';
import Postcards from './Postcards';

export default function Day1View() {
  const { sub } = useParams();
  const { cfg } = useApp();
  const current = DAY1_SUBS.find((s) => s.slug === sub);
  if (!current) return <Navigate to="/day1/breakout1" replace />;
  const label = current.label;
  return (
    <>
      <Crumb>Day 1 / {label}</Crumb>
      <SubNav
        label="Day 1 sessions"
        items={DAY1_SUBS.map((s) => ({
          to: `/day1/${s.slug}`,
          label: s.label,
          current: s.slug === sub,
          locked: !cfg.released[s.key],
        }))}
      />
      {sub === 'breakout2' ? <Breakout2 /> : sub === 'postcards' ? <Postcards /> : <Breakout1 />}
    </>
  );
}
