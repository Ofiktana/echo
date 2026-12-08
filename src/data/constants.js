export const STORAGE_KEY = 'workshopCompanion.data.v2';
export const SESSION_KEY = 'workshopCompanion.session.v2';
export const SCHEMA_VERSION = 2;
export const ADMIN_PIN = '1234';
export const MAX_GROUPS = 5;
export const MAX_MEMBERS = 5;
export const MAX_PIN_FAILS = 5;
export const LOCKOUT_MS = 30000;

export const CATEGORIES = ['Plenary', 'Breakout', 'Stretch Break', 'Case Study', 'Activity', 'Lunch'];

export const RAG = { R: 'Red', A: 'Amber', G: 'Green' };

export const NOTE_TYPES = [
  { id: 'gap', label: 'Gap' },
  { id: 'concern', label: 'Concern' },
  { id: 'action', label: 'Suggested action' },
  { id: 'help', label: 'Help needed' },
];

export const DAY1_SUBS = [
  { slug: 'breakout1', key: 'b1', label: 'Breakout 1' },
  { slug: 'breakout2', key: 'b2', label: 'Breakout 2' },
  { slug: 'postcards', key: 'postcards', label: 'Postcards' },
];

export const SECTIONS = [
  { id: 'b1', label: 'Breakout 1', day: 1 },
  { id: 'b2', label: 'Breakout 2', day: 1 },
  { id: 'postcards', label: 'Postcards', day: 1 },
  { id: 'day2', label: 'Day 2 challenge rooms', day: 2 },
];

export const SETTINGS_TABS = [
  { slug: 'sessions', label: 'Sessions' },
  { slug: 'agenda', label: 'Agenda' },
  { slug: 'participants', label: 'Participants & PINs' },
  { slug: 'content', label: 'Content' },
  { slug: 'groups', label: 'Groups' },
  { slug: 'rooms', label: 'Day 2 rooms' },
  { slug: 'data', label: 'Data & export' },
];

export const VAGUE_PHRASES = [
  'poor execution', 'contractor issue', 'lack of collaboration', 'poor planning', 'communication', 'bad management',
  'no ownership', 'lack of commitment', 'poor coordination', 'bureaucracy', 'teamwork', 'lack of focus', 'delays', 'funding',
];

export const BAR_COLORS = ['#008A45', '#234A99', '#F05A28', '#50B7B2', '#FFB719', '#54AF3A'];
export const CLOUD_COLORS = ['#234A99', '#006B35', '#B3121A', '#8f2c09', '#145a57', '#1B2430'];

export const CAT_STYLES = {
  Plenary: { bg: '#E2E9F6', color: '#234A99', border: '#234A99' },
  Breakout: { bg: '#E3F4EA', color: '#006B35', border: '#008A45' },
  StretchBreak: { bg: '#DDF1F0', color: '#145a57', border: '#50B7B2' },
  CaseStudy: { bg: '#FDE6DD', color: '#8f2c09', border: '#F05A28' },
  Activity: { bg: '#FFF2D1', color: '#6b4a00', border: '#FFB719' },
  Lunch: { bg: '#FCE1E2', color: '#B3121A', border: '#ED1C24' },
};

export const NOTE_STYLES = {
  gap: { bg: '#FFF0C2', border: '#FFB719', activeBg: '#FFB719', activeColor: '#1b1b1b' },
  concern: { bg: '#FDE6DD', border: '#F05A28', activeBg: '#C23D10', activeColor: '#fff' },
  action: { bg: '#E3F4EA', border: '#008A45', activeBg: '#008A45', activeColor: '#fff' },
  help: { bg: '#E2E9F6', border: '#234A99', activeBg: '#234A99', activeColor: '#fff' },
};
