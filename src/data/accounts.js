// OpenAsset CSM mock data — 40 accounts across lifecycle stages
const stages = ['Onboarding', 'Adoption', 'Growth', 'Renewal'];
const tiers = ['Enterprise', 'Mid-Market', 'SMB'];
const industries = ['General Contractor', 'Architecture', 'Engineering', 'Real Estate Developer', 'Specialty Contractor'];

const names = [
  'Turner Construction', 'Skanska USA', 'AECOM', 'Gensler', 'HDR Inc',
  'Perkins&Will', 'HKS Architects', 'Mortenson', 'DPR Construction', 'Hensel Phelps',
  'Clark Construction', 'Jacobs Engineering', 'Stantec', 'CBRE Group', 'JLL',
  'Cushman & Wakefield', 'Balfour Beatty', 'Webcor Builders', 'Swinerton', 'McCarthy Building',
  'Suffolk Construction', 'Brasfield & Gorrie', 'Holder Construction', 'Whiting-Turner', 'Gilbane Building',
  'Walsh Group', 'Kiewit Corporation', 'PCL Construction', 'Bechtel', 'Fluor Corporation',
  'Structure Tone', 'Lendlease', 'Arcadis', 'WSP Global', 'Arup Group',
  'HOK', 'Callison RTKL', 'SmithGroup', 'Page Southerland', 'EYP Architecture'
];

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[rand(0, arr.length - 1)]; }

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

function generateRiskSignals(account) {
  const signals = [];
  if (account.usageTrend < -15) signals.push({ type: 'usage_drop', severity: 'high', detail: `Usage down ${Math.abs(account.usageTrend)}% in 30d` });
  if (account.usageTrend < -5 && account.usageTrend >= -15) signals.push({ type: 'usage_drop', severity: 'medium', detail: `Usage down ${Math.abs(account.usageTrend)}% in 30d` });
  if (account.sentimentScore < 40) signals.push({ type: 'negative_sentiment', severity: 'high', detail: `Sentiment score ${account.sentimentScore}/100 (Gong)` });
  if (account.stakeholderChange) signals.push({ type: 'stakeholder_change', severity: 'high', detail: 'Key stakeholder left (LinkedIn alert)' });
  if (account.openTickets > 5) signals.push({ type: 'ticket_spike', severity: 'high', detail: `${account.openTickets} open tickets in Zendesk` });
  if (account.openTickets > 2 && account.openTickets <= 5) signals.push({ type: 'ticket_spike', severity: 'medium', detail: `${account.openTickets} open tickets in Zendesk` });
  if (account.engagementDelta < -20) signals.push({ type: 'engagement_drop', severity: 'medium', detail: `Engagement down ${Math.abs(account.engagementDelta)}% vs prior period` });
  if (account.daysInStage > account.expectedDaysInStage * 1.3) signals.push({ type: 'stalled', severity: 'medium', detail: `${account.daysInStage}d in ${account.stage} (expected ${account.expectedDaysInStage}d)` });
  return signals;
}

function generateMilestones(stage) {
  const all = [
    { name: 'Kickoff call', stage: 'Onboarding', typical: 3 },
    { name: 'Admin training', stage: 'Onboarding', typical: 7 },
    { name: 'Initial asset upload', stage: 'Onboarding', typical: 14 },
    { name: 'User provisioning complete', stage: 'Onboarding', typical: 10 },
    { name: 'Metadata schema configured', stage: 'Onboarding', typical: 21 },
    { name: 'First team rollout', stage: 'Adoption', typical: 30 },
    { name: '50% user activation', stage: 'Adoption', typical: 45 },
    { name: 'Integration setup (Procore/Newforma)', stage: 'Adoption', typical: 40 },
    { name: 'Search & tagging workflow live', stage: 'Adoption', typical: 50 },
    { name: '80% user activation', stage: 'Growth', typical: 60 },
    { name: 'Advanced reporting enabled', stage: 'Growth', typical: 75 },
    { name: 'Expansion discussion', stage: 'Growth', typical: 90 },
    { name: 'QBR completed', stage: 'Growth', typical: 90 },
    { name: 'Renewal review', stage: 'Renewal', typical: 120 },
  ];
  const stageIdx = stages.indexOf(stage);
  return all.map((m, i) => {
    const mStageIdx = stages.indexOf(m.stage);
    const completed = mStageIdx < stageIdx || (mStageIdx === stageIdx && Math.random() > 0.4);
    const overdue = !completed && mStageIdx <= stageIdx && Math.random() > 0.6;
    return { ...m, completed, overdue, completedDate: completed ? daysAgo(rand(5, 60)) : null };
  });
}

function generateRecentInteractions() {
  const types = ['Gong call', 'Email', 'Zendesk ticket', 'QBR', 'Slack message', 'Training session'];
  const count = rand(2, 6);
  return Array.from({ length: count }, (_, i) => ({
    type: pick(types),
    date: daysAgo(rand(1, 30)),
    summary: pick([
      'Discussed adoption challenges with project team',
      'Followed up on metadata configuration questions',
      'Reviewed usage report with admin',
      'Addressed integration issue with Procore',
      'Onboarding check-in — on track',
      'Escalation about search performance',
      'Training request for new hires',
      'Renewal timeline discussion',
      'Feature request: bulk tagging workflow',
      'Stakeholder intro meeting',
    ]),
  })).sort((a, b) => new Date(b.date) - new Date(a.date));
}

function generateTickets() {
  const subjects = [
    'Upload failing for large files', 'Search not returning expected results',
    'SSO login issue', 'Metadata fields not syncing', 'Permission error on shared folder',
    'Slow load times on project view', 'Integration sync broken', 'User unable to download assets',
    'Duplicate assets appearing', 'Training request for new team members',
  ];
  const severities = ['low', 'medium', 'high', 'urgent'];
  const count = rand(0, 8);
  return Array.from({ length: count }, () => ({
    subject: pick(subjects),
    severity: pick(severities),
    created: daysAgo(rand(0, 14)),
    status: pick(['open', 'open', 'pending', 'waiting']),
    replies: rand(0, 8),
  }));
}

export const accounts = names.map((name, i) => {
  const stage = pick(stages);
  const tier = pick(tiers);
  const expectedDaysInStage = stage === 'Onboarding' ? 30 : stage === 'Adoption' ? 60 : stage === 'Growth' ? 90 : 30;
  const daysInStage = rand(5, Math.floor(expectedDaysInStage * 1.8));
  const totalUsers = tier === 'Enterprise' ? rand(50, 300) : tier === 'Mid-Market' ? rand(15, 60) : rand(3, 20);
  const activeUsers = Math.floor(totalUsers * (rand(20, 95) / 100));
  const usageTrend = rand(-35, 25);
  const engagementDelta = rand(-30, 20);
  const sentimentScore = rand(15, 95);
  const stakeholderChange = Math.random() < 0.12;
  const openTickets = rand(0, 10);
  const arr = tier === 'Enterprise' ? rand(80000, 250000) : tier === 'Mid-Market' ? rand(25000, 80000) : rand(8000, 25000);
  const renewalDate = daysAgo(-rand(10, 180));
  const tickets = generateTickets();

  const account = {
    id: i + 1,
    name,
    tier,
    industry: pick(industries),
    stage,
    arr,
    totalUsers,
    activeUsers,
    usageTrend,
    engagementDelta,
    sentimentScore,
    stakeholderChange,
    openTickets: tickets.filter(t => t.status === 'open' || t.status === 'pending').length,
    tickets,
    daysInStage,
    expectedDaysInStage,
    renewalDate,
    lastContact: daysAgo(rand(0, 21)),
    csm: pick(['You', 'You', 'You', 'Sarah K.', 'Mike R.']),
    recentInteractions: generateRecentInteractions(),
    featureAdoption: {
      search: rand(10, 100),
      tagging: rand(5, 90),
      sharing: rand(10, 80),
      integrations: rand(0, 70),
      reporting: rand(0, 60),
      bulkUpload: rand(5, 85),
    },
    milestones: generateMilestones(stage),
  };
  account.riskSignals = generateRiskSignals(account);
  account.healthScore = Math.max(0, Math.min(100,
    50
    + (account.usageTrend > 0 ? 10 : account.usageTrend < -15 ? -20 : account.usageTrend < -5 ? -10 : 0)
    + (account.sentimentScore > 70 ? 10 : account.sentimentScore < 40 ? -15 : 0)
    + (account.openTickets > 5 ? -15 : account.openTickets > 2 ? -5 : 5)
    + (account.stakeholderChange ? -10 : 0)
    + (activeUsers / totalUsers > 0.7 ? 10 : activeUsers / totalUsers < 0.3 ? -10 : 0)
    + (account.daysInStage > expectedDaysInStage * 1.3 ? -10 : 0)
    + rand(-5, 5)
  ));
  return account;
});

export function getAtRiskAccounts() {
  return accounts.filter(a => a.riskSignals.length > 0)
    .sort((a, b) => {
      const aHigh = a.riskSignals.filter(r => r.severity === 'high').length;
      const bHigh = b.riskSignals.filter(r => r.severity === 'high').length;
      if (bHigh !== aHigh) return bHigh - aHigh;
      return a.healthScore - b.healthScore;
    });
}

export function getAccountsByStage(stage) {
  return accounts.filter(a => a.stage === stage);
}

export function generateRecommendations(account) {
  const recs = [];
  if (account.usageTrend < -10) recs.push({ action: 'Schedule proactive check-in', reason: 'Usage declining', priority: 'high', type: 'check-in' });
  if (account.sentimentScore < 40) recs.push({ action: 'Review recent Gong calls & address concerns', reason: 'Low sentiment detected', priority: 'high', type: 'review' });
  if (account.stakeholderChange) recs.push({ action: 'Validate new stakeholder & schedule intro', reason: 'Key contact change detected', priority: 'high', type: 'stakeholder' });
  if (account.openTickets > 3) recs.push({ action: 'Coordinate with support on open tickets', reason: `${account.openTickets} open tickets`, priority: 'high', type: 'support' });
  if (account.activeUsers / account.totalUsers < 0.4) recs.push({ action: 'Trigger training / re-engagement campaign', reason: `Only ${Math.round(account.activeUsers / account.totalUsers * 100)}% user activation`, priority: 'medium', type: 'training' });
  if (account.daysInStage > account.expectedDaysInStage) recs.push({ action: 'Review stalled milestones & unblock', reason: `${account.daysInStage}d in ${account.stage} stage`, priority: 'medium', type: 'lifecycle' });
  if (account.engagementDelta < -15) recs.push({ action: 'Re-engage low-activity users', reason: 'Engagement trending down', priority: 'medium', type: 'engagement' });
  if (account.featureAdoption.integrations < 20) recs.push({ action: 'Suggest integration setup (Procore/Newforma)', reason: 'Integration adoption low', priority: 'low', type: 'adoption' });
  if (recs.length === 0) recs.push({ action: 'Account healthy — schedule routine QBR', reason: 'No immediate risks', priority: 'low', type: 'routine' });
  return recs;
}
