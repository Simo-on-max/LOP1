// Static content for the LOP demo: stages, theory notes, sample data.

export const CHECKPOINTS = [30, 60, 90];
export const DAYS = [1, 30, 60, 90];
export const GAP_THRESHOLD = 2;

export const STAGES = [
  {
    id: 'learn',
    name: 'Learn',
    range: 'Days 1–30',
    start: 1,
    end: 30,
    style: 'Directing',
    managerShare: 'leads',
    managerRole: (m) => (m === 'You' ? 'You give clear instructions and show how the work is done.' : `${m} gives clear instructions and shows how the work is done.`),
    employeeRole: 'Watch, ask, and learn how things work here.',
    mode: 'Observe',
  },
  {
    id: 'contribute',
    name: 'Contribute',
    range: 'Days 31–60',
    start: 30,
    end: 60,
    style: 'Coaching',
    managerRole: (m) => (m === 'You' ? 'You are available for guidance and review work before it goes out.' : `${m} is available for guidance and reviews work before it goes out.`),
    employeeRole: 'Do real work, with a safety net.',
    mode: 'Do, with review',
  },
  {
    id: 'own',
    name: 'Own',
    range: 'Days 61–90',
    start: 60,
    end: 90,
    style: 'Delegating',
    managerRole: (m) => (m === 'You' ? 'You step back and agree outcomes, not steps.' : `${m} steps back and agrees outcomes, not steps.`),
    employeeRole: 'Run an agreed area of work on your own.',
    mode: 'Own',
  },
];

export function stageForDay(day) {
  if (day < 30) return STAGES[0];
  if (day < 60) return STAGES[1];
  return STAGES[2];
}

// Theory notes shown as small chips on the features they explain.
export const THEORY = {
  fayolDivision: {
    label: 'Fayol: division of work',
    text: 'Each person has a clear, specialised set of responsibilities. The Role Card writes them down on day one.',
  },
  fayolUnity: {
    label: 'Fayol: unity of command',
    text: 'An employee takes direction from one manager, so priorities never conflict.',
  },
  fayolAuthority: {
    label: 'Fayol: authority and responsibility',
    text: 'The right to decide comes with responsibility for the result. Decision rights make that line explicit.',
  },
  fayolGangplank: {
    label: 'Fayol: the gangplank',
    text: 'Colleagues can work directly with each other across the hierarchy, instead of routing everything through managers.',
  },
  fayolDirection: {
    label: 'Fayol: unity of direction',
    text: 'One plan and one set of goals for the work. Success measures tell both people what “good” looks like.',
  },
  fayolEsprit: {
    label: 'Fayol: esprit de corps',
    text: 'Team spirit grows when people know each other and know who to ask.',
  },
  situational: {
    label: 'Situational leadership',
    text: 'The manager adapts to the employee’s readiness: directing in Learn, coaching in Contribute, delegating in Own.',
  },
  psychSafety: {
    label: 'Psychological safety',
    text: 'People ask questions and admit mistakes when they know they won’t be punished for it. Anonymous questions lower the barrier.',
  },
  gapAnalysis: {
    label: 'Two-sided feedback',
    text: 'Manager and employee answer the same statements. Where their answers differ by 2 or more, there is something to talk about.',
  },
};

// The same six statements are answered by both people. Each maps to a Role Card field.
export const STATEMENTS = [
  {
    id: 'responsibilities',
    field: 'Responsibilities',
    theory: 'fayolDivision',
    employee: 'I understand what I’m responsible for.',
    manager: (n) => `${n} understands what they’re responsible for.`,
  },
  {
    id: 'reportsTo',
    field: 'Reports to',
    theory: 'fayolUnity',
    employee: 'I know who sets my priorities and gives me direction.',
    manager: (n) => `${n} knows who sets their priorities and gives them direction.`,
  },
  {
    id: 'decisions',
    field: 'Decision rights',
    theory: 'fayolAuthority',
    employee: 'I know which decisions I can make alone and which need approval.',
    manager: (n) => `${n} knows which decisions they can make alone and which need approval.`,
  },
  {
    id: 'collaborators',
    field: 'Works with',
    theory: 'fayolGangplank',
    employee: 'I know who to work with and who to ask for help.',
    manager: (n) => `${n} knows who to work with and who to ask for help.`,
  },
  {
    id: 'success',
    field: 'Success measures',
    theory: 'fayolDirection',
    employee: 'I know how my success in this role is measured.',
    manager: (n) => `${n} knows how their success in this role is measured.`,
  },
  {
    id: 'safety',
    field: 'Support',
    theory: 'psychSafety',
    employee: 'I feel safe asking questions and admitting mistakes.',
    manager: (n) => `${n} feels safe asking questions and admitting mistakes.`,
  },
];

export const SCALE = [
  { value: 1, label: 'Strongly disagree' },
  { value: 2, label: 'Disagree' },
  { value: 3, label: 'Not sure' },
  { value: 4, label: 'Agree' },
  { value: 5, label: 'Strongly agree' },
];

// Sample answers. Day 30 holds the key demo gap: decision rights (manager 5, employee 2).
export const SAMPLE_ANSWERS = {
  30: {
    manager: { responsibilities: 4, reportsTo: 5, decisions: 5, collaborators: 4, success: 4, safety: 4 },
    employee: { responsibilities: 4, reportsTo: 5, decisions: 2, collaborators: 3, success: 3, safety: 4 },
  },
  60: {
    manager: { responsibilities: 5, reportsTo: 5, decisions: 4, collaborators: 4, success: 5, safety: 4 },
    employee: { responsibilities: 4, reportsTo: 5, decisions: 4, collaborators: 4, success: 3, safety: 5 },
  },
  90: {
    manager: { responsibilities: 5, reportsTo: 5, decisions: 5, collaborators: 5, success: 5, safety: 5 },
    employee: { responsibilities: 5, reportsTo: 5, decisions: 4, collaborators: 5, success: 4, safety: 5 },
  },
};

export const EMPTY_CARD = {
  employeeName: '',
  title: '',
  team: '',
  purpose: '',
  responsibilities: [],
  reportsToName: '',
  reportsToTitle: '',
  collaborators: [],
  decideAlone: [],
  needsApproval: [],
  successMeasures: [],
};

export const SAMPLE_CARD = {
  employeeName: 'Maya Novak',
  title: 'Junior Marketing Specialist',
  team: 'Marketing',
  purpose:
    'Grow reach on LinkedIn and Instagram for our B2B product through a steady content calendar and well-run paid campaigns.',
  responsibilities: [
    'Plan and publish the social media content calendar',
    'Run paid social campaigns within the monthly budget',
    'Report campaign performance every week',
    'Brief the design team on campaign visuals',
  ],
  reportsToName: 'Tomas Berg',
  reportsToTitle: 'Marketing Lead',
  collaborators: [
    { name: 'Lena Fischer', reason: 'Onboarding buddy: content tools and team habits' },
    { name: 'Jonas Weber', reason: 'Campaign visuals and brand assets' },
    { name: 'Sara Kim', reason: 'Paid ads setup and budget tracking' },
    { name: 'Erik Holm', reason: 'Data for the weekly report' },
  ],
  decideAlone: [
    'Post copy, hashtags and scheduling',
    'Replies to comments and direct messages',
    'Boosting organic posts, up to €500 a month in total',
  ],
  needsApproval: [
    'Campaign spend above €500 a month',
    'New channels, agencies or paid tools',
    'Changes to brand voice or visual identity',
  ],
  successMeasures: [
    'Content calendar planned two weeks ahead',
    'LinkedIn engagement rate of 3% or more',
    'Weekly report sent every Monday by 10:00',
    'Campaigns delivered within budget',
  ],
};

// Sample colleagues for the Team Map.
export const TEAM = [
  {
    id: 'tomas',
    name: 'Tomas Berg',
    title: 'Marketing Lead',
    relation: 'manager',
    topics: ['priorities', 'approvals', 'budget', 'career goals'],
    note: 'Your manager. Weekly 1:1 on Thursdays.',
  },
  {
    id: 'lena',
    name: 'Lena Fischer',
    title: 'Content Specialist',
    relation: 'buddy',
    topics: ['content calendar', 'brand voice', 'scheduling tools', 'how the team works'],
    note: 'Your onboarding buddy. Ask her anything, however small.',
  },
  {
    id: 'jonas',
    name: 'Jonas Weber',
    title: 'Graphic Designer',
    relation: 'collaborator',
    topics: ['campaign visuals', 'brand assets', 'Figma', 'design briefs'],
    note: 'Needs briefs five working days before launch.',
  },
  {
    id: 'sara',
    name: 'Sara Kim',
    title: 'Performance Marketer',
    relation: 'collaborator',
    topics: ['paid ads', 'LinkedIn Ads', 'Meta Ads', 'budget tracking'],
    note: 'Owns the ad accounts and the monthly spend sheet.',
  },
  {
    id: 'erik',
    name: 'Erik Holm',
    title: 'Data Analyst',
    relation: 'collaborator',
    topics: ['reporting', 'dashboards', 'UTM links', 'Google Analytics'],
    note: 'Built the campaign dashboard you’ll report from.',
  },
  {
    id: 'nina',
    name: 'Nina Ross',
    title: 'Sales Manager',
    relation: 'wider',
    topics: ['customer insights', 'lead quality', 'case studies'],
    note: 'Knows which messages land with customers.',
  },
];

export const RELATIONS = {
  manager: 'Manager',
  buddy: 'Onboarding buddy',
  collaborator: 'Works with you',
  wider: 'Wider team',
};

export const FULL_VERSION = {
  okr: {
    title: 'OKR Tracker',
    text: 'Connects the employee’s goals to team and company objectives, so the 90-day plan feeds into what the business is trying to achieve.',
    points: [
      'Individual key results linked to team OKRs',
      'Success measures from the Role Card tracked as key results',
      'Quarterly review that continues after day 90',
    ],
  },
  growth: {
    title: 'Growth Tracker',
    text: 'Shows onboarding progress over time and turns it into a development plan once the first 90 days are done.',
    points: [
      'Check-in scores over time for every statement',
      'Skills gained per stage',
      'Next-step goals agreed at day 90',
    ],
  },
};

export function firstName(name, fallback) {
  const n = (name || '').trim();
  return n ? n.split(/\s+/)[0] : fallback;
}

export function initials(name) {
  return (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function cardIsReady(card) {
  return Boolean(
    card.employeeName.trim() && card.reportsToName.trim() && card.responsibilities.some((r) => r.trim()),
  );
}
