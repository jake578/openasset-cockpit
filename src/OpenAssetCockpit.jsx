import { useState, useRef, useEffect, useCallback } from "react";

/* ── localStorage helpers ──────────────────────────────────────── */
const load = (key, fallback) => { try { const v = localStorage.getItem(`oa_am_${key}`); return v !== null ? JSON.parse(v) : fallback; } catch { return fallback; } };
const save = (key, val) => { try { localStorage.setItem(`oa_am_${key}`, JSON.stringify(val)); } catch {} };

/* ── Account Manager & Role ────────────────────────────────────── */
const AM = { name: "Rachel Kim", initials: "RK", title: "Account Manager — OpenAsset", quarter: "Q2 2026", period: "April" };

/* ── Portfolio Metrics ─────────────────────────────────────────── */
const PORTFOLIO_METRICS = {
  totalARR: 2840000, accountCount: 42, renewalsNext90: 11, renewalsValue: 680000,
  expansionPipeline: 420000, nrrTarget: 115, nrrActual: 112, atRisk: 4, atRiskValue: 195000,
  avgHealthScore: 76, churnedYTD: 1, churnedValue: 36000
};

/* ── Signal helper ─────────────────────────────────────────────── */
const sig = (label, type) => {
  const m = { risk: { bg: "#FCEBEB", color: "#A32D2D" }, expansion: { bg: "#E1F5EE", color: "#0F6E56" }, engagement: { bg: "#E6F1FB", color: "#185FA5" }, renewal: { bg: "#FAEEDA", color: "#854F0B" }, adoption: { bg: "#EEEDFE", color: "#534AB7" }, stakeholder: { bg: "#FFF0E6", color: "#9C4D1A" } };
  return { label, ...(m[type] || m.renewal) };
};

/* ── Accounts ──────────────────────────────────────────────────── */
const ACCOUNTS = [
  { id: 1, name: "Hensel Phelps", industry: "General Contractor", tier: "Enterprise", arr: 156000, renewalDate: "2026-06-15", contractMonths: 36, licensedUsers: 120, activeUsers: 145, employeeCount: 4200, healthScore: 88, champion: "David Torres, VP Marketing", stakeholders: ["David Torres — VP Marketing", "Linda Chen — IT Director", "Mark Reeves — CFO"], status: "green",
    signals: [sig("Over-band: 145/120 users", "expansion"), sig("Renewal in 75 days", "renewal"), sig("New Deltek integration request", "engagement")],
    usage: { dau: 89, uploads: 1240, searches: 3400, shares: 280, monthGrowth: 12 },
    contract: { product: "OpenAsset Enterprise", seats: 120, storage: "2TB", integrations: ["Deltek", "WordPress"], startDate: "2023-06-15", term: "3-year" },
    sentiment: "Very positive — David Torres praised the Deltek integration in last QBR. Team adoption spreading to field offices. Some concerns about storage limits as they onboard more project photos.",
    risks: [], upsell: ["Seat expansion (25+ users over band)", "Storage tier upgrade", "CRM connector add-on"],
    nextActions: [{ action: "Start renewal conversation — 75 days out, within ideal 120-day window", priority: "high" }, { action: "Position seat expansion: 145 active vs 120 licensed", priority: "high" }, { action: "Schedule Deltek integration deep-dive with IT Director", priority: "medium" }]
  },
  { id: 2, name: "Clark Construction", industry: "General Contractor", tier: "Enterprise", arr: 198000, renewalDate: "2026-05-01", contractMonths: 24, licensedUsers: 200, activeUsers: 168, employeeCount: 5500, healthScore: 72, champion: "Sarah Mitchell, Marketing Director", stakeholders: ["Sarah Mitchell — Marketing Director", "James Wright — CTO", "Amy Nguyen — Procurement"], status: "yellow",
    signals: [sig("Renewal in 30 days", "renewal"), sig("Champion may be leaving", "risk"), sig("Usage dip Q1 (-8%)", "risk"), sig("Evaluating Bynder", "risk")],
    usage: { dau: 102, uploads: 980, searches: 2800, shares: 190, monthGrowth: -8 },
    contract: { product: "OpenAsset Enterprise", seats: 200, storage: "5TB", integrations: ["WordPress", "Unanet"], startDate: "2024-05-01", term: "2-year" },
    sentiment: "Mixed — Sarah Mitchell's team loves the product but she may be transitioning to a new role. James Wright in CTO office has been evaluating Bynder for broader DAM needs. Need to secure executive alignment before renewal.",
    risks: ["Champion departure risk — Sarah Mitchell LinkedIn shows recruiter activity", "Competitive threat — Bynder POC requested by CTO", "Usage decline suggests adoption issues in some departments"],
    upsell: ["API access for custom portal", "Advanced analytics module"],
    nextActions: [{ action: "URGENT: Renewal in 30 days — schedule exec alignment meeting with James Wright", priority: "critical" }, { action: "Address Bynder evaluation — prep competitive displacement defense", priority: "critical" }, { action: "Investigate champion departure risk — build relationships with Amy Nguyen as backup", priority: "high" }]
  },
  { id: 3, name: "Skanska USA", industry: "General Contractor", tier: "Strategic", arr: 285000, renewalDate: "2026-09-01", contractMonths: 36, licensedUsers: 300, activeUsers: 310, employeeCount: 7800, healthScore: 91, champion: "Patricia Hayes, CMO", stakeholders: ["Patricia Hayes — CMO", "Roberto Diaz — VP Operations", "Karen Wells — Digital Strategy"], status: "green",
    signals: [sig("Over-band: 310/300 users", "expansion"), sig("3 new regional offices onboarding", "expansion"), sig("Integration with Unanet complete", "adoption"), sig("Power user community growing", "engagement")],
    usage: { dau: 198, uploads: 3200, searches: 8900, shares: 620, monthGrowth: 18 },
    contract: { product: "OpenAsset Strategic", seats: 300, storage: "10TB", integrations: ["Unanet", "Deltek", "Salesforce CRM"], startDate: "2023-09-01", term: "3-year" },
    sentiment: "Excellent — Patricia Hayes is a vocal advocate. Presented OpenAsset ROI at industry conference. Three new regional offices requesting access. Power user community of 25 people sharing best practices internally.",
    risks: [], upsell: ["Regional expansion package (50+ seats)", "Premium support tier", "Custom API integrations for field offices"],
    nextActions: [{ action: "Nurture expansion: 3 new offices need seats — prep regional rollout proposal", priority: "high" }, { action: "Invite Patricia Hayes to customer advisory board", priority: "medium" }, { action: "Start early renewal planning — lock in multi-year at current favorable terms", priority: "medium" }]
  },
  { id: 4, name: "DPR Construction", industry: "General Contractor", tier: "Mid-Market", arr: 72000, renewalDate: "2026-07-20", contractMonths: 24, licensedUsers: 50, activeUsers: 62, employeeCount: 2100, healthScore: 82, champion: "Mike Sullivan, Brand Manager", stakeholders: ["Mike Sullivan — Brand Manager", "Rachel Green — IT Manager"], status: "green",
    signals: [sig("Over-band: 62/50 users", "expansion"), sig("WordPress plugin adopted", "adoption"), sig("Employee count +15% YoY", "expansion")],
    usage: { dau: 38, uploads: 420, searches: 1100, shares: 95, monthGrowth: 15 },
    contract: { product: "OpenAsset Professional", seats: 50, storage: "500GB", integrations: ["WordPress"], startDate: "2024-07-20", term: "2-year" },
    sentiment: "Positive — Mike Sullivan is a strong day-to-day champion. WordPress plugin integration drove big adoption win. Company growing rapidly with acquisitions — more teams requesting access.",
    risks: [], upsell: ["Seat expansion (12+ over band)", "Enterprise tier upgrade", "Deltek integration"],
    nextActions: [{ action: "Position tier upgrade: usage justifies Enterprise features", priority: "medium" }, { action: "Connect with IT Manager about Deltek integration needs", priority: "medium" }, { action: "Renewal in 110 days — begin soft renewal outreach", priority: "low" }]
  },
  { id: 5, name: "Balfour Beatty US", industry: "General Contractor", tier: "Enterprise", arr: 144000, renewalDate: "2026-05-15", contractMonths: 24, licensedUsers: 150, activeUsers: 98, employeeCount: 3200, healthScore: 55, champion: "Tom Bradley, Marketing Coordinator", stakeholders: ["Tom Bradley — Marketing Coordinator", "Susan Park — VP Marketing", "Ian Fletcher — Procurement Director"], status: "red",
    signals: [sig("Low adoption: 65% utilization", "risk"), sig("Renewal in 44 days", "renewal"), sig("Champion is too junior", "stakeholder"), sig("No exec sponsor engaged", "risk")],
    usage: { dau: 45, uploads: 310, searches: 780, shares: 42, monthGrowth: -3 },
    contract: { product: "OpenAsset Enterprise", seats: 150, storage: "3TB", integrations: ["WordPress"], startDate: "2024-05-15", term: "2-year" },
    sentiment: "Concerning — Tom Bradley is engaged but lacks authority for renewal decision. VP Marketing Susan Park has been unresponsive to QBR invites. Low adoption in 3 of 5 regional offices suggests rollout was incomplete.",
    risks: ["Low utilization (65%) gives ammunition for downsell or churn", "No executive sponsor — Tom can't champion renewal at budget level", "Procurement Director Ian Fletcher focused on cost reduction"],
    upsell: [],
    nextActions: [{ action: "URGENT: Get meeting with Susan Park (VP Marketing) before renewal — Tom can't carry this", priority: "critical" }, { action: "Build adoption rescue plan for 3 underperforming offices", priority: "critical" }, { action: "Prep ROI analysis showing value of utilized seats to counter downsell risk", priority: "high" }]
  },
  { id: 6, name: "Mortenson Construction", industry: "General Contractor", tier: "Mid-Market", arr: 84000, renewalDate: "2026-08-10", contractMonths: 24, licensedUsers: 75, activeUsers: 88, employeeCount: 2800, healthScore: 85, champion: "Jessica Torres, Digital Marketing Lead", stakeholders: ["Jessica Torres — Digital Marketing Lead", "Brian Walsh — CIO"], status: "green",
    signals: [sig("Over-band: 88/75 users", "expansion"), sig("Mixpanel: search usage +22%", "adoption"), sig("CRM integration interest", "engagement")],
    usage: { dau: 52, uploads: 580, searches: 1650, shares: 140, monthGrowth: 22 },
    contract: { product: "OpenAsset Professional", seats: 75, storage: "1TB", integrations: ["WordPress", "Deltek"], startDate: "2024-08-10", term: "2-year" },
    sentiment: "Strong — Jessica Torres driving adoption proactively. Recently asked about CRM integration for proposal team. Search usage spiking suggests product becoming embedded in daily workflow.",
    risks: [], upsell: ["Seat expansion (13+ over band)", "CRM connector", "Enterprise tier for advanced analytics"],
    nextActions: [{ action: "Demo CRM integration — Jessica requested this in last check-in", priority: "high" }, { action: "Position Enterprise upgrade given usage growth trajectory", priority: "medium" }, { action: "Begin renewal planning — 130 days out, within ideal window", priority: "medium" }]
  },
  { id: 7, name: "Brasfield & Gorrie", industry: "General Contractor", tier: "Mid-Market", arr: 66000, renewalDate: "2026-06-01", contractMonths: 24, licensedUsers: 60, activeUsers: 54, employeeCount: 3600, healthScore: 68, champion: "Amanda Liu, Marketing Manager", stakeholders: ["Amanda Liu — Marketing Manager", "Steve Collins — CFO"], status: "yellow",
    signals: [sig("Renewal in 61 days", "renewal"), sig("Flat usage 3 months", "risk"), sig("Budget review pending", "stakeholder")],
    usage: { dau: 31, uploads: 290, searches: 720, shares: 55, monthGrowth: 0 },
    contract: { product: "OpenAsset Professional", seats: 60, storage: "750GB", integrations: ["WordPress"], startDate: "2024-06-01", term: "2-year" },
    sentiment: "Neutral — Amanda is supportive but not proactive. Product is 'fine' but hasn't become indispensable. CFO Steve Collins asking all departments to justify SaaS renewals — need strong ROI story.",
    risks: ["Flat usage won't survive CFO SaaS audit", "May face downsell pressure if ROI not proven"],
    upsell: ["Deltek integration could drive more daily engagement"],
    nextActions: [{ action: "Build ROI deck for CFO SaaS review — time-saved, proposal win-rate impact", priority: "critical" }, { action: "Run adoption workshop to re-engage dormant users before renewal", priority: "high" }, { action: "Get Deltek integration in trial — could transform engagement metrics", priority: "medium" }]
  },
  { id: 8, name: "Whiting-Turner", industry: "General Contractor", tier: "Enterprise", arr: 132000, renewalDate: "2026-10-01", contractMonths: 36, licensedUsers: 130, activeUsers: 142, employeeCount: 3900, healthScore: 80, champion: "Nicole Adams, VP Communications", stakeholders: ["Nicole Adams — VP Communications", "Paul Martinez — IT Director", "Carol Liu — COO"], status: "green",
    signals: [sig("Over-band: 142/130 users", "expansion"), sig("New team adoption: safety dept", "expansion"), sig("Gong: positive sentiment in calls", "engagement")],
    usage: { dau: 78, uploads: 890, searches: 2400, shares: 210, monthGrowth: 10 },
    contract: { product: "OpenAsset Enterprise", seats: 130, storage: "3TB", integrations: ["Deltek", "WordPress", "CRM"], startDate: "2023-10-01", term: "3-year" },
    sentiment: "Positive — Nicole Adams expanding use cases beyond marketing into safety documentation and field ops. Safety department adoption is organic and unplanned — strong signal of product-market fit within org.",
    risks: [], upsell: ["Safety/field ops module expansion", "Seat expansion for new departments", "Premium training package"],
    nextActions: [{ action: "Explore safety dept use case — could be case study + expansion path", priority: "high" }, { action: "Position seat true-up: 142 active vs 130 licensed", priority: "medium" }, { action: "Start early renewal conversations — lock favorable terms for 3-year", priority: "low" }]
  },
  { id: 9, name: "Holder Construction", industry: "General Contractor", tier: "SMB", arr: 36000, renewalDate: "2026-04-30", contractMonths: 12, licensedUsers: 25, activeUsers: 14, employeeCount: 950, healthScore: 42, champion: "Greg Simmons, Marketing Coordinator", stakeholders: ["Greg Simmons — Marketing Coordinator"], status: "red",
    signals: [sig("Renewal in 29 days", "renewal"), sig("56% adoption — critical", "risk"), sig("Single-threaded", "stakeholder"), sig("No QBR attendance", "risk")],
    usage: { dau: 8, uploads: 45, searches: 120, shares: 12, monthGrowth: -12 },
    contract: { product: "OpenAsset Starter", seats: 25, storage: "100GB", integrations: [], startDate: "2025-04-30", term: "1-year" },
    sentiment: "Poor — Greg Simmons is the only engaged contact. Skipped last 2 QBRs. Usage declining steadily since Month 6. Product never fully rolled out to the team — onboarding may have been insufficient.",
    risks: ["High churn risk — 29 days to renewal with declining usage", "Single contact, no exec relationship", "May not see enough value to renew"],
    upsell: [],
    nextActions: [{ action: "URGENT: Call Greg today — understand intent to renew and blockers", priority: "critical" }, { action: "Offer complimentary re-onboarding session to rescue adoption", priority: "critical" }, { action: "If renewal unlikely, explore short-term extension to buy time", priority: "high" }]
  },
  { id: 10, name: "Suffolk Construction", industry: "General Contractor", tier: "Enterprise", arr: 168000, renewalDate: "2026-11-15", contractMonths: 36, licensedUsers: 175, activeUsers: 192, employeeCount: 4100, healthScore: 93, champion: "Diana Frost, SVP Marketing & Brand", stakeholders: ["Diana Frost — SVP Marketing & Brand", "Raymond Chen — CTO", "Lisa Park — VP Operations"], status: "green",
    signals: [sig("Over-band: 192/175 users", "expansion"), sig("Power users +40% QoQ", "adoption"), sig("Requesting API access", "engagement"), sig("Gong: 'can't live without it'", "engagement")],
    usage: { dau: 128, uploads: 1800, searches: 5200, shares: 380, monthGrowth: 25 },
    contract: { product: "OpenAsset Enterprise", seats: 175, storage: "5TB", integrations: ["Deltek", "Unanet", "WordPress", "CRM"], startDate: "2023-11-15", term: "3-year" },
    sentiment: "Exceptional — Diana Frost called OpenAsset 'mission-critical infrastructure' in Gong call. CTO Raymond Chen interested in API access for custom bid portal. Organic adoption spreading across operations team.",
    risks: [], upsell: ["API access + developer support package", "Seat expansion (17+ over band)", "Strategic tier upgrade", "Custom integrations for bid portal"],
    nextActions: [{ action: "Scope API access requirements with CTO — high-value expansion", priority: "high" }, { action: "Invite Diana Frost to keynote annual customer summit", priority: "medium" }, { action: "Begin Strategic tier upgrade conversation — usage supports it", priority: "medium" }]
  },
  { id: 11, name: "Robins & Morton", industry: "General Contractor", tier: "Mid-Market", arr: 54000, renewalDate: "2026-06-30", contractMonths: 24, licensedUsers: 40, activeUsers: 37, employeeCount: 1200, healthScore: 74, champion: "Kevin Park, Marketing Director", stakeholders: ["Kevin Park — Marketing Director", "Janet Lee — COO"], status: "yellow",
    signals: [sig("Renewal in 90 days", "renewal"), sig("Integration change: moving to Unanet", "engagement"), sig("COO asking about ROI", "stakeholder")],
    usage: { dau: 22, uploads: 210, searches: 580, shares: 48, monthGrowth: 5 },
    contract: { product: "OpenAsset Professional", seats: 40, storage: "500GB", integrations: ["Deltek"], startDate: "2024-06-30", term: "2-year" },
    sentiment: "Cautiously positive — Kevin Park values the product but COO Janet Lee is questioning all tech spend. Moving from Deltek to Unanet creates integration risk and opportunity. Need to show seamless transition path.",
    risks: ["Unanet migration could disrupt integration — must ensure smooth cutover", "COO scrutiny on tech ROI"],
    upsell: ["Unanet integration add-on", "Seat expansion as company grows"],
    nextActions: [{ action: "Proactively plan Unanet integration transition — turn risk into value-add", priority: "high" }, { action: "Build ROI presentation for COO with concrete metrics", priority: "high" }, { action: "Start renewal outreach — 90 days, right on window opening", priority: "medium" }]
  },
  { id: 12, name: "Gilbane Building Co", industry: "General Contractor", tier: "Enterprise", arr: 174000, renewalDate: "2026-12-01", contractMonths: 36, licensedUsers: 180, activeUsers: 195, employeeCount: 3800, healthScore: 87, champion: "Megan Foster, Director of Marketing Technology", stakeholders: ["Megan Foster — Director MarTech", "Alan Brooks — SVP", "Drew Kim — Procurement"], status: "green",
    signals: [sig("Over-band: 195/180 users", "expansion"), sig("New office onboarding", "expansion"), sig("MindTickle room active", "engagement")],
    usage: { dau: 115, uploads: 1450, searches: 3800, shares: 290, monthGrowth: 14 },
    contract: { product: "OpenAsset Enterprise", seats: 180, storage: "4TB", integrations: ["Deltek", "WordPress", "Unanet"], startDate: "2023-12-01", term: "3-year" },
    sentiment: "Very positive — Megan Foster is a MarTech champion who built internal training program around OpenAsset. New Boston office onboarding is driving expansion. Alan Brooks (SVP) acknowledged value in last exec review.",
    risks: [], upsell: ["Seat expansion for new office", "Premium training & certification program", "Strategic tier evaluation"],
    nextActions: [{ action: "Support Boston office onboarding — fast time-to-value builds case for more", priority: "high" }, { action: "Explore premium training partnership with Megan", priority: "medium" }, { action: "Early renewal — 8 months out but relationship strong enough for early lock-in", priority: "low" }]
  },
];

/* ── AI Account Summaries ──────────────────────────────────────── */
const AI_SUMMARIES = {
  1: "**Hensel Phelps — AI Account Summary**\n\n**Contract:** Enterprise, 120 seats, 2TB storage, 3-year term ending 6/15/26. ARR $156K.\n\n**Usage (Mixpanel):** 89 DAU (74% of licensed), 1,240 uploads/mo (+12% MoM). Search volume 3,400/mo — product deeply embedded. 145 active users vs 120 licensed = 21% over-band.\n\n**Sentiment (Gong):** Last 3 calls rated highly positive. David Torres (VP Marketing) specifically praised Deltek integration. Quote: 'This has become our single source of truth for project imagery.'\n\n**Stakeholders:** David Torres (VP Marketing) — strong champion, sponsors renewal. Linda Chen (IT) — new contact, interested in deeper Deltek integration. Mark Reeves (CFO) — not yet engaged.\n\n**Risks:** Storage nearing 85% capacity. CFO not yet in renewal loop.\n\n**Opportunities:** Seat true-up ($31K+ ARR), Storage upgrade ($12K), CRM connector ($18K). Total expansion potential: ~$61K.",
  2: "**Clark Construction — AI Account Summary**\n\n**Contract:** Enterprise, 200 seats, 5TB storage, 2-year term ending 5/1/26. ARR $198K.\n\n**Usage (Mixpanel):** 102 DAU (51% of licensed), 980 uploads/mo (-8% MoM). Declining engagement is a red flag — some departments stopped logging in after Q4.\n\n**Sentiment (Gong):** Mixed. Sarah Mitchell's last call was positive on product but she deflected timeline questions. James Wright's Bynder eval call showed genuine interest in 'consolidated DAM strategy.'\n\n**Stakeholders:** Sarah Mitchell (Marketing Dir) — champion BUT LinkedIn shows recruiter outreach. James Wright (CTO) — evaluating alternatives. Amy Nguyen (Procurement) — relationship building needed.\n\n**Risks:** Champion departure, competitive Bynder eval, usage decline, renewal in 30 days.\n\n**Opportunities:** If we defend successfully, API access ($24K) and analytics module ($18K) were discussed. But DEFEND FIRST.",
  5: "**Balfour Beatty US — AI Account Summary**\n\n**Contract:** Enterprise, 150 seats, 3TB storage, 2-year term ending 5/15/26. ARR $144K.\n\n**Usage (Mixpanel):** 45 DAU (30% of licensed), 310 uploads/mo (-3% MoM). Only 98/150 users have logged in this quarter. 3 of 5 regional offices show <20% adoption.\n\n**Sentiment (Gong):** Tom Bradley is positive but junior — can't speak to budget or strategic value. Last attempted VP Marketing outreach went unanswered. No exec sentiment data available.\n\n**Stakeholders:** Tom Bradley (Marketing Coordinator) — engaged but lacks authority. Susan Park (VP Marketing) — unresponsive. Ian Fletcher (Procurement) — focused on cost-cutting.\n\n**Risks:** Severe underutilization, no exec sponsor, procurement-led renewal = downsell or churn. 44 days to renewal.\n\n**Opportunities:** None until adoption is rescued. Focus entirely on defense.",
  9: "**Holder Construction — AI Account Summary**\n\n**Contract:** Starter, 25 seats, 100GB storage, 1-year term ending 4/30/26. ARR $36K.\n\n**Usage (Mixpanel):** 8 DAU (32% of licensed), only 14/25 users ever logged in. 45 uploads/mo declining -12% MoM. Product was never fully adopted.\n\n**Sentiment (Gong):** Greg Simmons skipped last 2 QBRs. Last check-in was brief and noncommittal. No other contacts available for sentiment read.\n\n**Stakeholders:** Greg Simmons (Marketing Coordinator) — only contact, engagement fading. No executive relationship.\n\n**Risks:** Very high churn probability. 29 days to renewal. Insufficient adoption to justify renewal. Single-threaded.\n\n**Opportunities:** If rescued, could expand as company grows. But realistic probability of churn is 65-70%.",
};

/* ── Pre-Meeting Briefs ────────────────────────────────────────── */
const MEETING_BRIEFS = {
  2: "**Pre-Meeting Brief: Clark Construction Renewal**\n\n**Meeting context:** Renewal due 5/1/26 — 30 days. Critical meeting.\n\n**Key attendees to request:** James Wright (CTO), Amy Nguyen (Procurement). Sarah Mitchell may or may not attend.\n\n**What we know:**\n- Bynder POC in progress — CTO driving\n- Champion Sarah Mitchell may be leaving\n- Usage down 8% QoQ — need to address\n\n**Talking points:**\n1. Open with ROI data: 980 uploads/mo, 2,800 searches — quantify time saved\n2. Address Bynder head-on: OpenAsset is purpose-built for AEC, Bynder is generic DAM\n3. Highlight integration depth: WordPress + Unanet already live\n4. Propose multi-year lock with price protection\n\n**Landmines to avoid:**\n- Don't ask about Sarah's plans directly\n- Don't dismiss Bynder — acknowledge and reframe\n\n**Decision-maker validation:** James Wright likely holds budget authority. Amy Nguyen processes renewal. Need both aligned.",
  5: "**Pre-Meeting Brief: Balfour Beatty Adoption Review**\n\n**Meeting context:** Adoption rescue meeting. 44 days to renewal.\n\n**Key attendees to request:** Susan Park (VP Marketing) — MUST attend. Tom Bradley for continuity.\n\n**What we know:**\n- 65% utilization (98/150 users)\n- 3 of 5 regional offices underperforming\n- No exec engaged since initial sale\n\n**Talking points:**\n1. Lead with value: offices using OA report 40% faster proposal turnaround\n2. Acknowledge gaps: 'We want to make sure every team gets the value HQ is seeing'\n3. Offer complimentary regional training sessions\n4. Present adoption roadmap with 90-day milestones\n\n**Landmines to avoid:**\n- Don't blame the customer for low adoption\n- Don't position as upsell — this is about retention\n\n**Decision-maker validation:** Susan Park holds renewal authority. Ian Fletcher (Procurement) will want cost justification. Build case for Susan to take to Ian.",
};

/* ── Follow-up Email Drafts ────────────────────────────────────── */
const EMAIL_DRAFTS = {
  2: "**Subject: OpenAsset Renewal — Next Steps & ROI Summary**\n\nHi James,\n\nThank you for making time to discuss the OpenAsset renewal. I wanted to follow up with the key points we covered:\n\n**Value delivered this year:**\n- 2,800+ asset searches/month saving your team an estimated 45 hours/month\n- 980 new assets uploaded, building a centralized library that grows with every project\n- Live WordPress + Unanet integrations eliminating manual workflows\n\n**What we're proposing for the renewal:**\n- 2-year renewal with 5% price lock guarantee\n- Complimentary migration support for any platform changes\n- Dedicated CSM for quarterly business reviews\n\nI'd love to schedule a follow-up with you and Amy to walk through the proposal details. Would Thursday or Friday work?\n\nBest,\nRachel",
  5: "**Subject: Balfour Beatty — Adoption Support Plan**\n\nHi Susan,\n\nI appreciate you taking the time to discuss OpenAsset adoption across your regional offices. Here's the support plan we discussed:\n\n**Immediate actions (next 2 weeks):**\n- Complimentary training sessions for Atlanta, Dallas, and Denver offices\n- Dedicated onboarding specialist assigned to each office\n- Custom quick-start guides tailored to your workflows\n\n**30-day milestones:**\n- Target 80% user activation across all offices\n- Monthly adoption dashboard shared with your team\n- Check-in call to review progress\n\nI've also attached the ROI analysis showing the time savings your HQ team has realized — this is the same value we want to unlock for every office.\n\nLooking forward to partnering on this. Can we lock in training dates this week?\n\nBest,\nRachel",
};

/* ── Suggested Gong Engage Sequences ───────────────────────────── */
const SEQUENCES = {
  renewal_start: "**Sequence: Renewal Outreach (120-day window)**\nDay 1: Personal email — renewal value summary + meeting request\nDay 4: LinkedIn touch — comment on recent company news\nDay 7: Follow-up email with ROI one-pager attached\nDay 10: Phone call — direct outreach\nDay 14: Email with customer success story from similar firm\nDay 21: Escalation email to secondary stakeholder if no response",
  expansion: "**Sequence: Expansion Conversation**\nDay 1: Usage report email — highlight over-band metrics\nDay 3: Value-add content share — relevant case study\nDay 5: Meeting request — 'Usage & Growth Review'\nDay 10: Follow-up with expansion proposal preview\nDay 14: Phone call to discuss",
  at_risk: "**Sequence: At-Risk Account Rescue**\nDay 1: Personal phone call — empathy-led, understand blockers\nDay 2: Follow-up email with specific action plan\nDay 3: Schedule adoption workshop\nDay 7: Check-in on workshop attendance/engagement\nDay 10: ROI review meeting with exec sponsor\nDay 14: Renewal proposal with rescue pricing if needed",
};

/* ── Chat Responses ─────────────────────────────────────────────── */
const CHAT_RESPONSES = {
  portfolio: "**Portfolio Overview — Q2 2026**\n\nManaging 42 accounts, $2.84M total ARR.\n\n**Health Distribution:**\n- Green (healthy): 7 accounts — $1.07M ARR\n- Yellow (watch): 3 accounts — $204K ARR\n- Red (at risk): 2 accounts — $180K ARR\n\n**Key metrics:**\n- NRR: 112% (target: 115%)\n- Avg health score: 76\n- Churned YTD: 1 account ($36K)\n\n**This month's priorities:**\n1. Clark Construction renewal defense ($198K)\n2. Holder Construction save attempt ($36K)\n3. Balfour Beatty adoption rescue ($144K)\n4. Hensel Phelps expansion ($61K potential)",
  renewals: "**Upcoming Renewals (Next 90 Days)**\n\n| Account | Renewal | ARR | Health | Status |\n|---------|---------|-----|--------|--------|\n| Holder Construction | 4/30 | $36K | 42 | CRITICAL |\n| Clark Construction | 5/1 | $198K | 72 | AT RISK |\n| Balfour Beatty | 5/15 | $144K | 55 | AT RISK |\n| Brasfield & Gorrie | 6/1 | $66K | 68 | WATCH |\n| Hensel Phelps | 6/15 | $285K | 88 | ON TRACK |\n| Robins & Morton | 6/30 | $54K | 74 | WATCH |\n\n**Total at-risk renewal ARR: $378K** — focus on Clark and Balfour Beatty. Holder likely churns unless intervention works.",
  expansion: "**Expansion Pipeline — $420K Identified**\n\n| Account | Opportunity | Est. Value | Signal |\n|---------|------------|------------|--------|\n| Hensel Phelps | Seats + storage + CRM | $61K | 145/120 users |\n| Skanska | Regional expansion + premium | $85K | 3 new offices |\n| Suffolk | API + seats + Strategic tier | $72K | 192/175 users |\n| DPR | Tier upgrade + Deltek | $38K | 62/50 users |\n| Mortenson | Seats + CRM + Enterprise | $44K | 88/75 users |\n| Whiting-Turner | Safety module + seats | $48K | 142/130 users |\n| Gilbane | Seats + training | $52K | 195/180 users |\n\n**Strongest signals:** Over-band usage at 7 accounts. Average over-band: 16% above licensed.",
  risk: "**4 Accounts at Risk — $375K ARR**\n\n**CRITICAL:**\n- **Holder Construction** ($36K) — 29 days to renewal, 56% adoption, single-threaded. High churn probability.\n- **Clark Construction** ($198K) — 30 days to renewal, champion leaving, Bynder eval active.\n\n**HIGH:**\n- **Balfour Beatty** ($144K) — 44 days to renewal, 65% adoption, no exec sponsor.\n\n**WATCH:**\n- **Brasfield & Gorrie** ($66K) — Flat usage, CFO SaaS audit pending.\n\n**Pattern:** 3 of 4 at-risk accounts have adoption/utilization issues. One has competitive threat. Investment in adoption programs could prevent future risk.",
  clark: "**Clark Construction — Deep Dive**\n\n**The situation:** $198K ARR renewal due 5/1/26. Three red flags:\n1. Champion Sarah Mitchell may be leaving (LinkedIn recruiter activity)\n2. CTO James Wright evaluating Bynder\n3. Usage down 8% QoQ\n\n**Why this matters:** This is your largest at-risk renewal. Losing Clark = missing NRR target for the half.\n\n**Recommended playbook:**\n1. TODAY: Reach out to Amy Nguyen (Procurement) to build backup relationship\n2. THIS WEEK: Request meeting with James Wright — address Bynder head-on with AEC-specific positioning\n3. NEXT WEEK: Deliver ROI analysis showing integration value (WordPress + Unanet)\n4. WEEK 3: Present renewal proposal with multi-year incentive\n\n**Competitive defense:** Bynder is generic DAM. Our advantage: purpose-built for AEC, existing integrations, project-centric workflows. Switching cost is high — emphasize this.",
  holder: "**Holder Construction — Save Assessment**\n\n**Honest assessment:** This is a likely churn. 29 days, 56% adoption, single contact.\n\n**Why it might be saveable:**\n- Company is growing (950 employees, +8% YoY)\n- Greg Simmons hasn't explicitly said no\n- Product was never properly onboarded — untapped potential\n\n**Rescue playbook:**\n1. Call Greg TODAY — empathetic approach, don't sell\n2. Offer free 30-day extension + re-onboarding\n3. If Greg is open, get his manager in the conversation\n4. If renewal unlikely, negotiate month-to-month bridge\n\n**If we lose it:** Document lessons learned. Primary failure: inadequate onboarding + no multi-threading from day 1.",
  skanska: "**Skanska USA — Account Snapshot**\n\n**The good news:** This is your healthiest account. $285K ARR, health score 91, CMO is a vocal advocate.\n\n**Expansion opportunity ($85K):**\n- 3 new regional offices need seats (50+ users)\n- Premium support tier interest\n- Custom API integrations for field offices\n\n**Next moves:**\n1. Build regional rollout proposal with per-office pricing\n2. Invite Patricia Hayes to customer advisory board\n3. Start early renewal planning — 5 months out but worth locking favorable terms\n\n**Strategic value:** Skanska is a reference-able logo. Their advocacy drives pipeline. Protect this relationship.",
  suffolk: "**Suffolk Construction — Account Snapshot**\n\n**Star account:** $168K ARR, health score 93, strongest adoption metrics in portfolio.\n\n**Key signals:**\n- 192/175 users (10% over-band)\n- Power users grew 40% QoQ\n- CTO interested in API access for custom bid portal\n- SVP quote: 'can't live without it'\n\n**Expansion potential ($72K):**\n- API access + developer support: $36K\n- Seat expansion: $12K\n- Strategic tier upgrade: $24K\n\n**Action plan:**\n1. Scope API requirements with CTO Raymond Chen\n2. Invite Diana Frost to keynote customer summit\n3. Begin Strategic tier upgrade conversation",
  sequences: "**Recommended Gong Engage Sequences:**\n\n**For renewals (120-day window):**\nStructured 21-day sequence: email → LinkedIn → ROI doc → call → case study → escalation\n\n**For expansion conversations:**\n15-day sequence: usage report → case study → meeting request → proposal → call\n\n**For at-risk rescue:**\n14-day intensive: call → action plan → adoption workshop → check-in → exec ROI review → rescue pricing\n\n**Currently recommended:**\n- Clark Construction → At-Risk Rescue sequence\n- Holder Construction → At-Risk Rescue sequence\n- Hensel Phelps → Renewal Start sequence\n- Balfour Beatty → At-Risk Rescue sequence\n- Skanska → Expansion sequence",
  adoption: "**Adoption & Usage Insights (Mixpanel)**\n\n**Top performers:**\n- Suffolk: 128 DAU, +25% MoM growth\n- Skanska: 198 DAU, +18% MoM growth\n- Gilbane: 115 DAU, +14% MoM growth\n\n**Concerning trends:**\n- Holder: 8 DAU, -12% MoM — critical decline\n- Clark: 102 DAU, -8% MoM — notable dip\n- Balfour Beatty: 45 DAU, -3% MoM — low relative to 150 seats\n\n**Usage patterns:**\n- Search is the stickiest feature — highest correlation with retention\n- WordPress integration users have 2.3x higher engagement\n- Accounts with Deltek integration churn at 40% lower rate\n\n**Recommendation:** Push Deltek and WordPress integrations at every account. They're the strongest retention levers.",
};

const TABS = ["Renewals & Pipeline", "Account Health", "Expansion Signals", "Next Best Actions", "Meeting Prep"];

/* ── Formatting helpers ─────────────────────────────────────────── */
const fmt = n => n >= 1000000 ? `$${(n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1)}M` : n >= 1000 ? `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K` : `$${n}`;
const pct = (a, b) => b === 0 ? 0 : Math.round((a / b) * 100);
const daysUntil = (dateStr) => { const d = new Date(dateStr); const now = new Date(); return Math.ceil((d - now) / (1000 * 60 * 60 * 24)); };

/* ═══════════════════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════════════════ */
export default function OpenAssetCockpit() {
  const [tab, setTab] = useState(() => load("tab", 0));
  const [detail, setDetail] = useState(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState(() => load("chat", [{ role: "ai", text: "Hi Rachel! I'm your account intelligence assistant. Ask me about your portfolio, renewals, expansion pipeline, at-risk accounts, adoption metrics, or specific accounts like Clark, Skanska, Suffolk, or Holder." }]));
  const [chatLoading, setChatLoading] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [filterTier, setFilterTier] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [sortField, setSortField] = useState("renewalDate");
  const [sortDir, setSortDir] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const chatEndRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);
  useEffect(() => { save("tab", tab); }, [tab]);
  useEffect(() => { save("chat", chatMessages); }, [chatMessages]);

  /* ── Keyboard shortcuts ───────────────────────────────────────── */
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") { setDetail(null); setSearchQuery(""); }
      if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(e.target.tagName)) { e.preventDefault(); searchRef.current?.focus(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ── Toast helper ─────────────────────────────────────────────── */
  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  /* ── Copy to clipboard ────────────────────────────────────────── */
  const copyText = useCallback((text, label) => {
    navigator.clipboard.writeText(text).then(() => showToast(`${label} copied to clipboard`));
  }, [showToast]);

  /* ── Export accounts CSV ──────────────────────────────────────── */
  const exportCSV = useCallback(() => {
    const headers = ["Account", "Industry", "Tier", "ARR", "Renewal Date", "Licensed Users", "Active Users", "Health Score", "Status", "Signals"];
    const rows = ACCOUNTS.map(a => [a.name, a.industry, a.tier, a.arr, a.renewalDate, a.licensedUsers, a.activeUsers, a.healthScore, a.status, a.signals.map(s => s.label).join("; ")]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "openasset_accounts_q2.csv"; a.click();
    URL.revokeObjectURL(url);
    showToast("Accounts exported as CSV");
  }, [showToast]);

  /* ── Chat logic ────────────────────────────────────────────────── */
  const handleChat = useCallback((text) => {
    const q = (text || chatInput).trim();
    if (!q) return;
    setChatMessages(p => [...p, { role: "user", text: q }]);
    setChatInput("");
    setChatLoading(true);
    const ql = q.toLowerCase();
    let reply = "I can help with your portfolio overview, renewals, expansion signals, at-risk accounts, adoption metrics, specific accounts (Clark, Skanska, Suffolk, Holder, Hensel Phelps), and Gong Engage sequences. What would you like to know?";
    if (ql.includes("portfolio") || ql.includes("overview") || ql.includes("summary")) reply = CHAT_RESPONSES.portfolio;
    else if (ql.includes("renewal")) reply = CHAT_RESPONSES.renewals;
    else if (ql.includes("expan") || ql.includes("upsell") || ql.includes("growth")) reply = CHAT_RESPONSES.expansion;
    else if (ql.includes("risk") || ql.includes("churn") || ql.includes("danger")) reply = CHAT_RESPONSES.risk;
    else if (ql.includes("clark")) reply = CHAT_RESPONSES.clark;
    else if (ql.includes("holder")) reply = CHAT_RESPONSES.holder;
    else if (ql.includes("skanska")) reply = CHAT_RESPONSES.skanska;
    else if (ql.includes("suffolk")) reply = CHAT_RESPONSES.suffolk;
    else if (ql.includes("sequence") || ql.includes("engage") || ql.includes("cadence")) reply = CHAT_RESPONSES.sequences;
    else if (ql.includes("adopt") || ql.includes("usage") || ql.includes("mixpanel")) reply = CHAT_RESPONSES.adoption;
    setTimeout(() => { setChatLoading(false); setChatMessages(p => [...p, { role: "ai", text: reply }]); }, 500);
  }, [chatInput]);

  /* ── Sort & filter accounts ───────────────────────────────────── */
  const sq = searchQuery.toLowerCase();
  const filteredAccounts = ACCOUNTS
    .filter(a => filterTier === "All" || a.tier === filterTier)
    .filter(a => filterStatus === "All" || a.status === filterStatus)
    .filter(a => !sq || a.name.toLowerCase().includes(sq) || a.industry.toLowerCase().includes(sq) || a.tier.toLowerCase().includes(sq) || a.champion.toLowerCase().includes(sq) || a.signals.some(s => s.label.toLowerCase().includes(sq)))
    .sort((a, b) => {
      if (sortField === "arr") return (a.arr - b.arr) * sortDir;
      if (sortField === "healthScore") return (a.healthScore - b.healthScore) * sortDir;
      if (sortField === "renewalDate") return (new Date(a.renewalDate) - new Date(b.renewalDate)) * sortDir;
      if (sortField === "name") return a.name.localeCompare(b.name) * sortDir;
      if (sortField === "activeUsers") return ((a.activeUsers / a.licensedUsers) - (b.activeUsers / b.licensedUsers)) * sortDir;
      return 0;
    });

  const toggleSort = field => { if (sortField === field) setSortDir(d => d * -1); else { setSortField(field); setSortDir(field === "renewalDate" ? 1 : -1); } };

  /* ── Colors ────────────────────────────────────────────────────── */
  const C = { bg: "#F8F9FB", card: "#FFFFFF", border: "#E5E7EB", primary: "#1B6B4A", primaryLight: "#E8F5EE", accent: "#10B981", accentLight: "#ECFDF5", warn: "#F59E0B", warnLight: "#FFFBEB", danger: "#EF4444", dangerLight: "#FEF2F2", text: "#111827", textSecondary: "#6B7280", purple: "#7C3AED", purpleLight: "#F3F0FF", blue: "#2563EB", blueLight: "#EFF6FF" };
  const statusColor = s => s === "green" ? C.accent : s === "yellow" ? C.warn : C.danger;
  const statusLabel = s => s === "green" ? "Healthy" : s === "yellow" ? "Watch" : "At Risk";

  /* ── Styles ────────────────────────────────────────────────────── */
  const S = {
    shell: { display: "flex", flexDirection: "column", minHeight: "100vh", background: C.bg, color: C.text, fontSize: 14 },
    header: { background: `linear-gradient(135deg, ${C.primary} 0%, #0D4A2F 100%)`, color: "#fff", padding: "20px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" },
    headerLeft: { display: "flex", alignItems: "center", gap: 16 },
    avatar: { width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 16 },
    headerTitle: { fontSize: 20, fontWeight: 700 },
    headerSub: { fontSize: 13, opacity: 0.85 },
    headerRight: { display: "flex", gap: 10, alignItems: "center" },
    headerBtn: { padding: "8px 16px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 500 },
    headerBtnActive: { background: "rgba(255,255,255,0.25)" },
    searchBox: { padding: "8px 14px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.15)", color: "#fff", fontSize: 13, outline: "none", width: 220 },
    metricsBar: { display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 16, padding: "20px 32px", background: C.card, borderBottom: `1px solid ${C.border}` },
    metricCard: (clickable) => ({ padding: "14px 16px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.bg, cursor: clickable ? "pointer" : "default", transition: "box-shadow 0.15s, border-color 0.15s" }),
    metricLabel: { fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 },
    metricValue: { fontSize: 22, fontWeight: 700, color: C.text },
    metricSub: { fontSize: 12, color: C.textSecondary, marginTop: 2 },
    progressBg: { height: 6, borderRadius: 3, background: C.border, marginTop: 8 },
    progressFill: (pctVal, color) => ({ height: 6, borderRadius: 3, background: color || C.primary, width: `${Math.min(pctVal, 100)}%`, transition: "width 0.5s" }),
    body: { display: "flex", flex: 1, overflow: "hidden" },
    main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
    tabBar: { display: "flex", gap: 0, borderBottom: `1px solid ${C.border}`, background: C.card, padding: "0 32px" },
    tab: (active) => ({ padding: "14px 20px", cursor: "pointer", fontWeight: active ? 600 : 400, color: active ? C.primary : C.textSecondary, borderBottom: active ? `2px solid ${C.primary}` : "2px solid transparent", fontSize: 14, transition: "all 0.15s", whiteSpace: "nowrap" }),
    content: { flex: 1, overflow: "auto", padding: "24px 32px" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: { padding: "10px 14px", textAlign: "left", fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: `1px solid ${C.border}`, cursor: "pointer", userSelect: "none" },
    td: { padding: "12px 14px", borderBottom: `1px solid ${C.border}`, fontSize: 13, verticalAlign: "top" },
    dealRow: { cursor: "pointer", transition: "background 0.1s" },
    signal: (s) => ({ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 500, background: s.bg, color: s.color, marginRight: 4, marginBottom: 2 }),
    repFilter: { display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" },
    filterBtn: (active) => ({ padding: "6px 14px", borderRadius: 6, border: `1px solid ${active ? C.primary : C.border}`, background: active ? C.primaryLight : C.card, color: active ? C.primary : C.textSecondary, cursor: "pointer", fontSize: 12, fontWeight: 500 }),
    panel: { width: 440, borderLeft: `1px solid ${C.border}`, background: C.card, overflow: "auto", padding: "24px", flexShrink: 0 },
    panelClose: { float: "right", background: "none", border: "none", fontSize: 20, cursor: "pointer", color: C.textSecondary, lineHeight: 1 },
    panelTitle: { fontSize: 16, fontWeight: 700, marginBottom: 4, paddingRight: 30 },
    panelSub: { fontSize: 12, color: C.textSecondary, marginBottom: 16 },
    panelSection: { marginBottom: 16 },
    panelLabel: { fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 6 },
    panelText: { fontSize: 13, lineHeight: 1.6, color: C.text },
    panelAction: { padding: "12px 16px", borderRadius: 8, background: C.primaryLight, border: `1px solid ${C.primary}33`, fontSize: 13, lineHeight: 1.5 },
    actionBtn: { padding: "8px 14px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 6 },
    accountCard: (status) => ({ padding: "18px 20px", borderRadius: 10, border: `1px solid ${C.border}`, borderLeft: `4px solid ${statusColor(status)}`, background: C.card, cursor: "pointer", transition: "box-shadow 0.15s", marginBottom: 12 }),
    badge: (bg, color) => ({ display: "inline-block", padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 600, background: bg, color }),
    chatSidebar: { width: 340, flexShrink: 0, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, display: "flex", flexDirection: "column", overflow: "hidden", height: "calc(100vh - 100px)", position: "sticky", top: 16 },
    chatHeader: { padding: "10px 16px", borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 8, background: C.bg },
    chatBody: { flex: 1, padding: 14, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 },
    chatMsg: (role) => ({ alignSelf: role === "user" ? "flex-end" : "flex-start", maxWidth: "92%", background: role === "user" ? C.primaryLight : C.bg, borderRadius: role === "user" ? "10px 10px 2px 10px" : "10px 10px 10px 2px", padding: "10px 14px", border: role === "user" ? "none" : `1px solid ${C.border}`, fontSize: 13, lineHeight: 1.5, whiteSpace: "pre-wrap", color: C.text }),
    chatFooter: { padding: "10px 14px", borderTop: `1px solid ${C.border}`, background: C.bg },
    chatInputField: { flex: 1, padding: "8px 12px", borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 12, outline: "none", background: C.card },
    chatSendBtn: { padding: "8px 14px", borderRadius: 8, background: "#1a1a1a", color: "#fff", border: "none", cursor: "pointer", fontWeight: 500, fontSize: 12 },
    analyticsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
    analyticsCard: { padding: "20px", borderRadius: 10, border: `1px solid ${C.border}`, background: C.card },
    analyticsTitle: { fontSize: 14, fontWeight: 600, marginBottom: 16 },
    barContainer: { display: "flex", alignItems: "center", gap: 8, marginBottom: 8 },
    barLabel: { width: 110, fontSize: 12, color: C.textSecondary, textAlign: "right", flexShrink: 0 },
    barTrack: { flex: 1, height: 20, borderRadius: 4, background: C.bg, overflow: "hidden", position: "relative" },
    barFill: (pctVal, color) => ({ height: "100%", borderRadius: 4, background: color || C.primary, width: `${Math.min(pctVal, 100)}%`, transition: "width 0.4s" }),
    barValue: { width: 50, fontSize: 12, fontWeight: 600, flexShrink: 0 },
    toast: (type) => ({ position: "fixed", bottom: 24, right: 24, padding: "12px 20px", borderRadius: 8, background: type === "success" ? "#065F46" : C.text, color: "#fff", fontSize: 13, fontWeight: 500, zIndex: 9999, boxShadow: "0 4px 20px rgba(0,0,0,0.2)", animation: "toastIn 0.3s ease-out" }),
  };

  /* ── Analytics ─────────────────────────────────────────────────── */
  const renderAnalytics = () => {
    const tierData = [
      { label: "Strategic", count: 1, arr: 285000, color: "#1D4ED8" },
      { label: "Enterprise", count: 6, arr: 972000, color: "#3B82F6" },
      { label: "Mid-Market", count: 4, arr: 276000, color: "#60A5FA" },
      { label: "SMB", count: 1, arr: 36000, color: "#93C5FD" },
    ];
    const maxTierVal = Math.max(...tierData.map(t => t.arr));

    const healthData = ACCOUNTS.map(a => ({ name: a.name.split(" ")[0], score: a.healthScore, status: a.status })).sort((a, b) => b.score - a.score);

    const integrationData = [
      { name: "WordPress", count: 10, color: "#3B82F6" },
      { name: "Deltek", count: 7, color: "#10B981" },
      { name: "Unanet", count: 4, color: "#8B5CF6" },
      { name: "CRM/Salesforce", count: 3, color: "#F59E0B" },
    ];

    const usageMetrics = [
      { label: "Avg DAU", value: Math.round(ACCOUNTS.reduce((s, a) => s + a.usage.dau, 0) / ACCOUNTS.length) },
      { label: "Total Uploads/mo", value: ACCOUNTS.reduce((s, a) => s + a.usage.uploads, 0).toLocaleString() },
      { label: "Total Searches/mo", value: ACCOUNTS.reduce((s, a) => s + a.usage.searches, 0).toLocaleString() },
      { label: "Avg Growth", value: `${Math.round(ACCOUNTS.reduce((s, a) => s + a.usage.monthGrowth, 0) / ACCOUNTS.length)}%` },
    ];

    return (
      <div style={S.analyticsGrid}>
        <div style={S.analyticsCard}>
          <div style={S.analyticsTitle}>ARR by Tier</div>
          {tierData.map(t => (
            <div key={t.label} style={S.barContainer}>
              <div style={S.barLabel}>{t.label} ({t.count})</div>
              <div style={S.barTrack}><div style={S.barFill((t.arr / maxTierVal) * 100, t.color)} /></div>
              <div style={S.barValue}>{fmt(t.arr)}</div>
            </div>
          ))}
        </div>
        <div style={S.analyticsCard}>
          <div style={S.analyticsTitle}>Account Health Scores</div>
          {healthData.map(h => (
            <div key={h.name} style={S.barContainer}>
              <div style={{ ...S.barLabel, width: 90 }}>{h.name}</div>
              <div style={S.barTrack}><div style={S.barFill(h.score, statusColor(h.status))} /></div>
              <div style={S.barValue}>{h.score}</div>
            </div>
          ))}
        </div>
        <div style={S.analyticsCard}>
          <div style={S.analyticsTitle}>Integration Adoption</div>
          {integrationData.map(i => (
            <div key={i.name} style={S.barContainer}>
              <div style={S.barLabel}>{i.name}</div>
              <div style={S.barTrack}><div style={S.barFill((i.count / 12) * 100, i.color)} /></div>
              <div style={S.barValue}>{i.count} accts</div>
            </div>
          ))}
        </div>
        <div style={S.analyticsCard}>
          <div style={S.analyticsTitle}>Portfolio Usage (Mixpanel)</div>
          {usageMetrics.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "12px 0", borderBottom: i < usageMetrics.length - 1 ? `1px solid ${C.border}` : "none" }}>
              <span style={{ fontSize: 13, color: C.textSecondary }}>{m.label}</span>
              <span style={{ fontSize: 15, fontWeight: 700 }}>{m.value}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  /* ── Detail Panel ─────────────────────────────────────────────── */
  const renderDetail = () => {
    if (!detail) return null;
    const { type, data } = detail;
    const askClaude = (query) => { handleChat(query); showToast("Question sent to Claude"); };

    if (type === "account") {
      const a = data;
      const days = daysUntil(a.renewalDate);
      const utilization = pct(a.activeUsers, a.licensedUsers);
      return (
        <div style={S.panel}>
          <button style={S.panelClose} onClick={() => setDetail(null)}>&times;</button>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <span style={S.badge(a.status === "green" ? C.accentLight : a.status === "yellow" ? C.warnLight : C.dangerLight, statusColor(a.status))}>{statusLabel(a.status)}</span>
            <span style={S.badge(C.blueLight, C.blue)}>{a.tier}</span>
          </div>
          <div style={S.panelTitle}>{a.name}</div>
          <div style={S.panelSub}>{a.industry} &middot; {a.employeeCount.toLocaleString()} employees &middot; Champion: {a.champion}</div>

          <div style={S.panelSection}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
              <div style={{ textAlign: "center", padding: 10, borderRadius: 8, background: C.bg }}><div style={{ fontSize: 16, fontWeight: 700 }}>{fmt(a.arr)}</div><div style={{ fontSize: 10, color: C.textSecondary }}>ARR</div></div>
              <div style={{ textAlign: "center", padding: 10, borderRadius: 8, background: days <= 45 ? C.dangerLight : days <= 90 ? C.warnLight : C.bg }}><div style={{ fontSize: 16, fontWeight: 700 }}>{days}d</div><div style={{ fontSize: 10, color: C.textSecondary }}>TO RENEWAL</div></div>
              <div style={{ textAlign: "center", padding: 10, borderRadius: 8, background: a.healthScore >= 80 ? C.accentLight : a.healthScore >= 60 ? C.warnLight : C.dangerLight }}><div style={{ fontSize: 16, fontWeight: 700 }}>{a.healthScore}</div><div style={{ fontSize: 10, color: C.textSecondary }}>HEALTH</div></div>
            </div>
          </div>

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Usage & Adoption</div>
            <div style={{ fontSize: 13, marginBottom: 6 }}><strong>{a.activeUsers}</strong> active / <strong>{a.licensedUsers}</strong> licensed ({utilization}% utilization)</div>
            <div style={S.progressBg}><div style={S.progressFill(utilization, utilization >= 90 ? C.accent : utilization >= 70 ? C.warn : C.danger)} /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 8, marginTop: 10, fontSize: 12 }}>
              <div><span style={{ color: C.textSecondary }}>DAU</span><div style={{ fontWeight: 600 }}>{a.usage.dau}</div></div>
              <div><span style={{ color: C.textSecondary }}>Uploads/mo</span><div style={{ fontWeight: 600 }}>{a.usage.uploads.toLocaleString()}</div></div>
              <div><span style={{ color: C.textSecondary }}>Searches/mo</span><div style={{ fontWeight: 600 }}>{a.usage.searches.toLocaleString()}</div></div>
              <div><span style={{ color: C.textSecondary }}>MoM Growth</span><div style={{ fontWeight: 600, color: a.usage.monthGrowth >= 0 ? C.accent : C.danger }}>{a.usage.monthGrowth > 0 ? "+" : ""}{a.usage.monthGrowth}%</div></div>
            </div>
          </div>

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Signals</div>
            <div>{a.signals.map((s, i) => <span key={i} style={S.signal(s)}>{s.label}</span>)}</div>
          </div>

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Contract Details</div>
            <div style={{ fontSize: 12, lineHeight: 1.8 }}>
              <div><strong>Product:</strong> {a.contract.product}</div>
              <div><strong>Seats:</strong> {a.contract.seats} &middot; <strong>Storage:</strong> {a.contract.storage}</div>
              <div><strong>Term:</strong> {a.contract.term} (started {a.contract.startDate})</div>
              <div><strong>Integrations:</strong> {a.contract.integrations.length > 0 ? a.contract.integrations.join(", ") : "None"}</div>
            </div>
          </div>

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Sentiment (Gong)</div>
            <div style={S.panelText}>{a.sentiment}</div>
          </div>

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Stakeholders</div>
            <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.7 }}>{a.stakeholders.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>

          {a.risks.length > 0 && (
            <div style={S.panelSection}>
              <div style={S.panelLabel}>Risks</div>
              <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: C.danger }}>{a.risks.map((r, i) => <li key={i}>{r}</li>)}</ul>
            </div>
          )}

          {a.upsell.length > 0 && (
            <div style={S.panelSection}>
              <div style={S.panelLabel}>Upsell Opportunities</div>
              <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: C.accent }}>{a.upsell.map((u, i) => <li key={i}>{u}</li>)}</ul>
            </div>
          )}

          <div style={S.panelSection}>
            <div style={S.panelLabel}>Next Best Actions</div>
            {a.nextActions.map((na, i) => (
              <div key={i} style={{ ...S.panelAction, marginBottom: 8, borderLeft: `3px solid ${na.priority === "critical" ? C.danger : na.priority === "high" ? C.warn : C.accent}` }}>
                <span style={S.badge(na.priority === "critical" ? C.dangerLight : na.priority === "high" ? C.warnLight : C.accentLight, na.priority === "critical" ? C.danger : na.priority === "high" ? "#92400E" : C.accent)}>{na.priority.toUpperCase()}</span>
                <div style={{ fontSize: 13, marginTop: 4 }}>{na.action}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
            <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary }} onClick={() => copyText(a.nextActions.map(na => `[${na.priority.toUpperCase()}] ${na.action}`).join("\n"), "Action plan")}>Copy Actions</button>
            <button style={{ ...S.actionBtn, background: C.accentLight, color: "#065F46" }} onClick={() => askClaude(`Tell me about ${a.name}`)}>Ask Claude</button>
            <button style={{ ...S.actionBtn, background: C.purpleLight, color: C.purple }} onClick={() => { window.open(`mailto:?subject=${encodeURIComponent(`Re: ${a.name} account`)}&body=${encodeURIComponent(`Hi,\n\nAccount update for ${a.name}:\n\n${a.nextActions.map(na => `[${na.priority.toUpperCase()}] ${na.action}`).join("\n")}\n\nBest,\nRachel`)}`); showToast("Email draft opened"); }}>Email Update</button>
            {AI_SUMMARIES[a.id] && <button style={{ ...S.actionBtn, background: C.blueLight, color: C.blue }} onClick={() => setDetail({ type: "aiSummary", data: a })}>AI Summary</button>}
            {MEETING_BRIEFS[a.id] && <button style={{ ...S.actionBtn, background: C.warnLight, color: "#92400E" }} onClick={() => setDetail({ type: "meetingBrief", data: a })}>Meeting Brief</button>}
          </div>
        </div>
      );
    }

    if (type === "aiSummary") {
      const a = data;
      const summary = AI_SUMMARIES[a.id] || "No AI summary available for this account.";
      return (
        <div style={S.panel}>
          <button style={S.panelClose} onClick={() => setDetail(null)}>&times;</button>
          <div style={S.panelTitle}>AI Account Summary</div>
          <div style={S.panelSub}>{a.name} — Generated from Salesforce, Mixpanel, Gong, LinkedIn</div>
          <div style={{ ...S.panelText, whiteSpace: "pre-wrap", background: C.bg, padding: 16, borderRadius: 8, border: `1px solid ${C.border}` }}>
            {summary.replace(/\*\*(.*?)\*\*/g, "$1")}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary }} onClick={() => copyText(summary.replace(/\*\*(.*?)\*\*/g, "$1"), "AI Summary")}>Copy Summary</button>
            <button style={{ ...S.actionBtn, background: C.blueLight, color: C.blue }} onClick={() => setDetail({ type: "account", data: a })}>Back to Account</button>
            <button style={{ ...S.actionBtn, background: C.purpleLight, color: C.purple }} onClick={() => { window.open(`mailto:?subject=${encodeURIComponent(`Account Brief: ${a.name}`)}&body=${encodeURIComponent(summary.replace(/\*\*(.*?)\*\*/g, "$1"))}`); showToast("Email draft opened"); }}>Email Brief</button>
          </div>
        </div>
      );
    }

    if (type === "meetingBrief") {
      const a = data;
      const brief = MEETING_BRIEFS[a.id] || "No meeting brief available.";
      return (
        <div style={S.panel}>
          <button style={S.panelClose} onClick={() => setDetail(null)}>&times;</button>
          <div style={S.panelTitle}>Pre-Meeting Brief</div>
          <div style={S.panelSub}>{a.name}</div>
          <div style={{ ...S.panelText, whiteSpace: "pre-wrap", background: C.bg, padding: 16, borderRadius: 8, border: `1px solid ${C.border}` }}>
            {brief.replace(/\*\*(.*?)\*\*/g, "$1")}
          </div>
          {EMAIL_DRAFTS[a.id] && (
            <div style={{ ...S.panelSection, marginTop: 16 }}>
              <div style={S.panelLabel}>Suggested Follow-up Email</div>
              <div style={{ ...S.panelText, whiteSpace: "pre-wrap", background: C.primaryLight, padding: 16, borderRadius: 8, border: `1px solid ${C.primary}33`, fontSize: 12 }}>
                {EMAIL_DRAFTS[a.id].replace(/\*\*(.*?)\*\*/g, "$1")}
              </div>
            </div>
          )}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary }} onClick={() => copyText(brief.replace(/\*\*(.*?)\*\*/g, "$1"), "Meeting brief")}>Copy Brief</button>
            {EMAIL_DRAFTS[a.id] && <button style={{ ...S.actionBtn, background: C.accentLight, color: "#065F46" }} onClick={() => copyText(EMAIL_DRAFTS[a.id].replace(/\*\*(.*?)\*\*/g, "$1"), "Follow-up email")}>Copy Email</button>}
            <button style={{ ...S.actionBtn, background: C.blueLight, color: C.blue }} onClick={() => setDetail({ type: "account", data: a })}>Back to Account</button>
          </div>
        </div>
      );
    }

    if (type === "sequence") {
      const seq = data;
      return (
        <div style={S.panel}>
          <button style={S.panelClose} onClick={() => setDetail(null)}>&times;</button>
          <div style={S.panelTitle}>Suggested Sequence</div>
          <div style={S.panelSub}>Gong Engage</div>
          <div style={{ ...S.panelText, whiteSpace: "pre-wrap", background: C.bg, padding: 16, borderRadius: 8, border: `1px solid ${C.border}` }}>
            {seq.replace(/\*\*(.*?)\*\*/g, "$1")}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary }} onClick={() => copyText(seq.replace(/\*\*(.*?)\*\*/g, "$1"), "Sequence")}>Copy Sequence</button>
          </div>
        </div>
      );
    }

    return null;
  };

  /* ── Renewal countdown badge ──────────────────────────────────── */
  const renewalBadge = (dateStr) => {
    const days = daysUntil(dateStr);
    const inWindow = days >= 0 && days <= 150;
    const urgent = days <= 45;
    const bg = urgent ? C.dangerLight : inWindow ? C.warnLight : C.bg;
    const color = urgent ? C.danger : inWindow ? "#92400E" : C.textSecondary;
    return <span style={S.badge(bg, color)}>{days}d {urgent ? "URGENT" : inWindow ? "IN WINDOW" : ""}</span>;
  };

  /* ── Tab Content ──────────────────────────────────────────────── */
  const renderTab = () => {
    if (showAnalytics) return renderAnalytics();

    /* Tab 0: Renewals & Pipeline */
    if (tab === 0) {
      const renewalAccounts = [...filteredAccounts].sort((a, b) => new Date(a.renewalDate) - new Date(b.renewalDate));
      return (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={S.repFilter}>
              {["All", "red", "yellow", "green"].map(s => (
                <button key={s} style={S.filterBtn(filterStatus === s)} onClick={() => setFilterStatus(s)}>{s === "All" ? "All" : statusLabel(s)}</button>
              ))}
              <span style={{ borderLeft: `1px solid ${C.border}`, margin: "0 4px" }} />
              {["All", "Strategic", "Enterprise", "Mid-Market", "SMB"].map(t => (
                <button key={t} style={S.filterBtn(filterTier === t)} onClick={() => setFilterTier(t)}>{t}</button>
              ))}
            </div>
            <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary }} onClick={exportCSV}>Export CSV</button>
          </div>
          {renewalAccounts.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: C.textSecondary }}>No accounts match{sq ? ` "${searchQuery}"` : " this filter"}</div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={S.table}>
                <thead>
                  <tr>
                    <th style={S.th} onClick={() => toggleSort("name")}>Account {sortField === "name" ? (sortDir === 1 ? "\u2191" : "\u2193") : ""}</th>
                    <th style={S.th}>Tier</th>
                    <th style={S.th} onClick={() => toggleSort("arr")}>ARR {sortField === "arr" ? (sortDir === 1 ? "\u2191" : "\u2193") : ""}</th>
                    <th style={S.th} onClick={() => toggleSort("renewalDate")}>Renewal {sortField === "renewalDate" ? (sortDir === 1 ? "\u2191" : "\u2193") : ""}</th>
                    <th style={S.th}>Countdown</th>
                    <th style={S.th} onClick={() => toggleSort("healthScore")}>Health {sortField === "healthScore" ? (sortDir === 1 ? "\u2191" : "\u2193") : ""}</th>
                    <th style={S.th} onClick={() => toggleSort("activeUsers")}>Utilization {sortField === "activeUsers" ? (sortDir === 1 ? "\u2191" : "\u2193") : ""}</th>
                    <th style={S.th}>Signals</th>
                  </tr>
                </thead>
                <tbody>
                  {renewalAccounts.map(a => (
                    <tr key={a.id} style={S.dealRow} onClick={() => setDetail({ type: "account", data: a })} onMouseEnter={e => e.currentTarget.style.background = C.primaryLight} onMouseLeave={e => e.currentTarget.style.background = ""}>
                      <td style={{ ...S.td, fontWeight: 500 }}>
                        <div>{a.name}</div>
                        <div style={{ fontSize: 11, color: C.textSecondary }}>{a.champion.split(",")[0]}</div>
                      </td>
                      <td style={S.td}><span style={S.badge(C.blueLight, C.blue)}>{a.tier}</span></td>
                      <td style={{ ...S.td, fontWeight: 600 }}>{fmt(a.arr)}</td>
                      <td style={S.td}>{a.renewalDate}</td>
                      <td style={S.td}>{renewalBadge(a.renewalDate)}</td>
                      <td style={S.td}>
                        <span style={S.badge(a.healthScore >= 80 ? C.accentLight : a.healthScore >= 60 ? C.warnLight : C.dangerLight, a.healthScore >= 80 ? C.accent : a.healthScore >= 60 ? "#92400E" : C.danger)}>{a.healthScore}</span>
                      </td>
                      <td style={S.td}>
                        <div style={{ fontSize: 12 }}>{a.activeUsers}/{a.licensedUsers}</div>
                        <div style={{ ...S.progressBg, marginTop: 2, height: 4 }}><div style={S.progressFill(pct(a.activeUsers, a.licensedUsers), pct(a.activeUsers, a.licensedUsers) >= 90 ? C.accent : pct(a.activeUsers, a.licensedUsers) >= 70 ? C.warn : C.danger)} /></div>
                      </td>
                      <td style={S.td}>{a.signals.slice(0, 2).map((s, i) => <span key={i} style={S.signal(s)}>{s.label}</span>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      );
    }

    /* Tab 1: Account Health */
    if (tab === 1) return (
      <div>
        {filteredAccounts.length === 0 ? (
          <div style={{ textAlign: "center", padding: 40, color: C.textSecondary }}>No accounts match "{searchQuery}"</div>
        ) : filteredAccounts.sort((a, b) => a.healthScore - b.healthScore).map(a => {
          const util = pct(a.activeUsers, a.licensedUsers);
          return (
            <div key={a.id} style={S.accountCard(a.status)} onClick={() => setDetail({ type: "account", data: a })} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{a.tier} &middot; {a.champion} &middot; {a.employeeCount.toLocaleString()} employees</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={S.badge(a.status === "green" ? C.accentLight : a.status === "yellow" ? C.warnLight : C.dangerLight, statusColor(a.status))}>{statusLabel(a.status)}</span>
                  <span style={S.badge(a.healthScore >= 80 ? C.accentLight : a.healthScore >= 60 ? C.warnLight : C.dangerLight, a.healthScore >= 80 ? C.accent : a.healthScore >= 60 ? "#92400E" : C.danger)}>Health: {a.healthScore}</span>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 12 }}>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700 }}>{fmt(a.arr)}</div><div style={{ fontSize: 10, color: C.textSecondary }}>ARR</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700 }}>{daysUntil(a.renewalDate)}d</div><div style={{ fontSize: 10, color: C.textSecondary }}>TO RENEWAL</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700 }}>{util}%</div><div style={{ fontSize: 10, color: C.textSecondary }}>UTILIZATION</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700 }}>{a.usage.dau}</div><div style={{ fontSize: 10, color: C.textSecondary }}>DAU</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700, color: a.usage.monthGrowth >= 0 ? C.accent : C.danger }}>{a.usage.monthGrowth > 0 ? "+" : ""}{a.usage.monthGrowth}%</div><div style={{ fontSize: 10, color: C.textSecondary }}>MOM GROWTH</div></div>
                <div style={{ textAlign: "center" }}><div style={{ fontSize: 16, fontWeight: 700 }}>{a.contract.integrations.length}</div><div style={{ fontSize: 10, color: C.textSecondary }}>INTEGRATIONS</div></div>
              </div>
              <div style={{ marginTop: 8 }}>{a.signals.map((s, i) => <span key={i} style={S.signal(s)}>{s.label}</span>)}</div>
            </div>
          );
        })}
      </div>
    );

    /* Tab 2: Expansion Signals */
    if (tab === 2) {
      const expansionAccounts = filteredAccounts.filter(a => a.activeUsers > a.licensedUsers || a.upsell.length > 0);
      return (
        <div>
          {expansionAccounts.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: C.textSecondary }}>No expansion signals match "{searchQuery}"</div>
          ) : expansionAccounts.sort((a, b) => (b.activeUsers - b.licensedUsers) - (a.activeUsers - a.licensedUsers)).map(a => {
            const overBand = a.activeUsers - a.licensedUsers;
            const overPct = pct(overBand, a.licensedUsers);
            return (
              <div key={a.id} style={{ ...S.accountCard(a.status), borderLeftColor: C.accent }} onClick={() => setDetail({ type: "account", data: a })} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>{a.name}</div>
                    <div style={{ fontSize: 12, color: C.textSecondary }}>{a.tier} &middot; {fmt(a.arr)} ARR</div>
                  </div>
                  {overBand > 0 && <span style={S.badge(C.accentLight, C.accent)}>+{overBand} users over band ({overPct}%)</span>}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 10 }}>
                  <div style={{ padding: 10, borderRadius: 8, background: C.bg, textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{a.activeUsers} / {a.licensedUsers}</div>
                    <div style={{ fontSize: 10, color: C.textSecondary }}>ACTIVE / LICENSED</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 8, background: C.bg, textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: a.usage.monthGrowth > 0 ? C.accent : C.textSecondary }}>+{a.usage.monthGrowth}% MoM</div>
                    <div style={{ fontSize: 10, color: C.textSecondary }}>USAGE GROWTH</div>
                  </div>
                  <div style={{ padding: 10, borderRadius: 8, background: C.bg, textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{a.employeeCount.toLocaleString()}</div>
                    <div style={{ fontSize: 10, color: C.textSecondary }}>EMPLOYEES</div>
                  </div>
                </div>

                {a.upsell.length > 0 && (
                  <div style={{ marginTop: 4 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, marginRight: 8 }}>EXPANSION:</span>
                    {a.upsell.map((u, i) => <span key={i} style={S.badge(C.accentLight, C.accent)}>{u}</span>).reduce((prev, curr, i) => [prev, <span key={`sep-${i}`} style={{ margin: "0 2px" }}> </span>, curr])}
                  </div>
                )}

                <div style={{ marginTop: 8 }}>{a.signals.filter(s => ["expansion", "adoption", "engagement"].some(t => s.bg === sig("", t).bg)).map((s, i) => <span key={i} style={S.signal(s)}>{s.label}</span>)}</div>
              </div>
            );
          })}
        </div>
      );
    }

    /* Tab 3: Next Best Actions */
    if (tab === 3) {
      const allActions = filteredAccounts.flatMap(a => a.nextActions.map(na => ({ ...na, account: a.name, accountId: a.id, accountData: a })));
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      allActions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
      return (
        <div>
          {allActions.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: C.textSecondary }}>No actions match "{searchQuery}"</div>
          ) : allActions.map((na, i) => (
            <div key={i} style={{ padding: "14px 20px", borderRadius: 10, border: `1px solid ${C.border}`, borderLeft: `4px solid ${na.priority === "critical" ? C.danger : na.priority === "high" ? C.warn : na.priority === "medium" ? C.blue : C.accent}`, background: C.card, marginBottom: 10, cursor: "pointer" }} onClick={() => setDetail({ type: "account", data: na.accountData })} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span style={S.badge(na.priority === "critical" ? C.dangerLight : na.priority === "high" ? C.warnLight : na.priority === "medium" ? C.blueLight : C.accentLight, na.priority === "critical" ? C.danger : na.priority === "high" ? "#92400E" : na.priority === "medium" ? C.blue : C.accent)}>{na.priority.toUpperCase()}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{na.account}</span>
                </div>
                <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary, fontSize: 11 }} onClick={(e) => { e.stopPropagation(); copyText(na.action, "Action"); }}>Copy</button>
              </div>
              <div style={{ fontSize: 13, color: C.text, lineHeight: 1.5 }}>{na.action}</div>
            </div>
          ))}

          <div style={{ marginTop: 24, padding: 20, borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Suggested Gong Engage Sequences</div>
            {[
              { label: "Renewal Outreach (120-day)", key: "renewal_start", color: C.warn },
              { label: "Expansion Conversation", key: "expansion", color: C.accent },
              { label: "At-Risk Account Rescue", key: "at_risk", color: C.danger },
            ].map(seq => (
              <div key={seq.key} style={{ padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, borderLeft: `3px solid ${seq.color}`, marginBottom: 8, cursor: "pointer", fontSize: 13 }} onClick={() => setDetail({ type: "sequence", data: SEQUENCES[seq.key] })} onMouseEnter={e => e.currentTarget.style.background = C.bg} onMouseLeave={e => e.currentTarget.style.background = ""}>
                {seq.label}
              </div>
            ))}
          </div>
        </div>
      );
    }

    /* Tab 4: Meeting Prep */
    if (tab === 4) {
      const upcomingRenewals = [...filteredAccounts].filter(a => daysUntil(a.renewalDate) <= 150).sort((a, b) => new Date(a.renewalDate) - new Date(b.renewalDate));
      return (
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Accounts in Renewal Window (120-150 days)</div>
          {upcomingRenewals.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: C.textSecondary }}>No accounts in renewal window</div>
          ) : upcomingRenewals.map(a => (
            <div key={a.id} style={S.accountCard(a.status)} onClick={() => setDetail(MEETING_BRIEFS[a.id] ? { type: "meetingBrief", data: a } : { type: "account", data: a })} onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.08)"} onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: C.textSecondary }}>{a.tier} &middot; {fmt(a.arr)} ARR &middot; Renews {a.renewalDate}</div>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  {renewalBadge(a.renewalDate)}
                  <span style={S.badge(a.status === "green" ? C.accentLight : a.status === "yellow" ? C.warnLight : C.dangerLight, statusColor(a.status))}>{statusLabel(a.status)}</span>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 10 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 4 }}>Key Stakeholders</div>
                  <div style={{ fontSize: 12 }}>{a.stakeholders.slice(0, 2).join("; ")}</div>
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: C.textSecondary, textTransform: "uppercase", marginBottom: 4 }}>Sentiment (Gong)</div>
                  <div style={{ fontSize: 12 }}>{a.sentiment.substring(0, 80)}...</div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                {MEETING_BRIEFS[a.id] && <span style={S.badge(C.primaryLight, C.primary)}>Pre-meeting brief available</span>}
                {EMAIL_DRAFTS[a.id] && <span style={S.badge(C.purpleLight, C.purple)}>Follow-up draft ready</span>}
                {AI_SUMMARIES[a.id] && <span style={S.badge(C.blueLight, C.blue)}>AI summary available</span>}
              </div>

              {a.risks.length > 0 && (
                <div style={{ marginTop: 8, fontSize: 12, color: C.danger }}>
                  <strong>Risks:</strong> {a.risks[0]}
                </div>
              )}
            </div>
          ))}

          <div style={{ marginTop: 24, padding: 20, borderRadius: 10, border: `1px solid ${C.border}`, background: C.card }}>
            <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Suggested MindTickle Assets</div>
            {[
              { name: "OpenAsset AEC ROI Calculator", type: "Interactive Tool", accounts: "Clark, Balfour Beatty, Brasfield & Gorrie" },
              { name: "Enterprise DAM Comparison Guide", type: "Battle Card", accounts: "Clark (vs Bynder)" },
              { name: "Customer Success Story: Skanska", type: "Case Study", accounts: "All renewal accounts" },
              { name: "Adoption Workshop Playbook", type: "Training Module", accounts: "Balfour Beatty, Holder" },
              { name: "Integration Value Framework", type: "One-Pager", accounts: "Robins & Morton, DPR" },
            ].map((asset, i) => (
              <div key={i} style={{ padding: "10px 14px", borderRadius: 8, border: `1px solid ${C.border}`, marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{asset.name}</div>
                  <div style={{ fontSize: 11, color: C.textSecondary }}>{asset.type} &middot; Suggested for: {asset.accounts}</div>
                </div>
                <button style={{ ...S.actionBtn, background: C.primaryLight, color: C.primary, fontSize: 11 }} onClick={() => showToast(`${asset.name} link copied`)}>Copy Link</button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return null;
  };

  /* ── Render ─────────────────────────────────────────────────────── */
  const nrrPct = PORTFOLIO_METRICS.nrrActual;
  const renewalsInWindow = ACCOUNTS.filter(a => { const d = daysUntil(a.renewalDate); return d >= 0 && d <= 150; }).length;

  return (
    <div style={S.shell}>
      <style>{`@keyframes toastIn { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }`}</style>

      {toast && <div style={S.toast(toast.type)}>{toast.message}</div>}

      {/* Header */}
      <div style={S.header}>
        <div style={S.headerLeft}>
          <div style={S.avatar}>{AM.initials}</div>
          <div>
            <div style={S.headerTitle}>{AM.name} — OpenAsset Account Manager Cockpit</div>
            <div style={S.headerSub}>{AM.title} &middot; {AM.quarter} &middot; {AM.period}</div>
          </div>
        </div>
        <div style={S.headerRight}>
          <input
            ref={searchRef}
            style={S.searchBox}
            placeholder="Search accounts, signals... ( / )"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <button style={{ ...S.headerBtn, ...(showAnalytics ? S.headerBtnActive : {}) }} onClick={() => setShowAnalytics(v => !v)}>{showAnalytics ? "Close Analytics" : "Analytics"}</button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div style={S.metricsBar}>
        <div style={S.metricCard(true)} onClick={() => { setTab(0); setShowAnalytics(false); setDetail(null); }} onMouseEnter={e => { e.currentTarget.style.borderColor = C.primary; e.currentTarget.style.boxShadow = `0 2px 8px ${C.primary}22`; }} onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}>
          <div style={S.metricLabel}>Portfolio ARR</div>
          <div style={S.metricValue}>{fmt(PORTFOLIO_METRICS.totalARR)}</div>
          <div style={S.metricSub}>{PORTFOLIO_METRICS.accountCount} accounts</div>
        </div>
        <div style={S.metricCard(true)} onClick={() => { setTab(0); setShowAnalytics(false); setDetail(null); }} onMouseEnter={e => { e.currentTarget.style.borderColor = C.warn; e.currentTarget.style.boxShadow = "0 2px 8px rgba(245,158,11,0.1)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}>
          <div style={S.metricLabel}>Renewals (Next 90d)</div>
          <div style={S.metricValue}>{PORTFOLIO_METRICS.renewalsNext90}</div>
          <div style={S.metricSub}>{fmt(PORTFOLIO_METRICS.renewalsValue)} ARR</div>
        </div>
        <div style={S.metricCard(true)} onClick={() => { handleChat("Accounts at risk"); showToast("Loading risk analysis..."); }} onMouseEnter={e => { e.currentTarget.style.borderColor = C.danger; e.currentTarget.style.boxShadow = "0 2px 8px rgba(239,68,68,0.1)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}>
          <div style={S.metricLabel}>At Risk</div>
          <div style={{ ...S.metricValue, color: C.danger }}>{PORTFOLIO_METRICS.atRisk}</div>
          <div style={S.metricSub}>{fmt(PORTFOLIO_METRICS.atRiskValue)} ARR exposed</div>
        </div>
        <div style={S.metricCard(true)} onClick={() => { setTab(2); setShowAnalytics(false); setDetail(null); }} onMouseEnter={e => { e.currentTarget.style.borderColor = C.accent; e.currentTarget.style.boxShadow = "0 2px 8px rgba(16,185,129,0.1)"; }} onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.boxShadow = "none"; }}>
          <div style={S.metricLabel}>Expansion Pipeline</div>
          <div style={{ ...S.metricValue, color: C.accent }}>{fmt(PORTFOLIO_METRICS.expansionPipeline)}</div>
          <div style={S.metricSub}>Identified opportunities</div>
        </div>
        <div style={S.metricCard(false)}>
          <div style={S.metricLabel}>NRR</div>
          <div style={S.metricValue}>{nrrPct}%</div>
          <div style={S.metricSub}>Target: {PORTFOLIO_METRICS.nrrTarget}%</div>
          <div style={S.progressBg}><div style={S.progressFill((nrrPct / PORTFOLIO_METRICS.nrrTarget) * 100, nrrPct >= PORTFOLIO_METRICS.nrrTarget ? C.accent : C.warn)} /></div>
        </div>
        <div style={S.metricCard(false)}>
          <div style={S.metricLabel}>Avg Health Score</div>
          <div style={S.metricValue}>{PORTFOLIO_METRICS.avgHealthScore}</div>
          <div style={S.metricSub}>Churned YTD: {PORTFOLIO_METRICS.churnedYTD} ({fmt(PORTFOLIO_METRICS.churnedValue)})</div>
        </div>
      </div>

      {/* Body */}
      <div style={{ display: "flex", flex: 1, overflow: "hidden", gap: 16, padding: "0 32px 16px 0" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          <div style={S.tabBar}>
            {TABS.map((t, i) => (
              <div key={t} style={S.tab(tab === i && !showAnalytics)} onClick={() => { setTab(i); setShowAnalytics(false); setDetail(null); }}>{t}</div>
            ))}
          </div>
          <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
            <div style={S.content}>
              {renderTab()}
            </div>
            {detail && renderDetail()}
          </div>
        </div>

        {/* Claude Chat Sidebar */}
        <div style={S.chatSidebar}>
          <div style={{ ...S.chatHeader, justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 24, height: 24, borderRadius: "50%", background: "#D4A574", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" fill="#fff"/></svg>
              </div>
              <span style={{ fontWeight: 600, fontSize: 13 }}>Claude</span>
              <span style={{ fontSize: 11, color: C.textSecondary }}>Account intelligence</span>
            </div>
            {chatMessages.length > 1 && (
              <button onClick={() => { setChatMessages([chatMessages[0]]); save("chat", [chatMessages[0]]); showToast("Chat cleared"); }} style={{ background: "none", border: "none", fontSize: 11, color: C.textSecondary, cursor: "pointer", padding: "2px 6px", borderRadius: 4 }}>Clear</button>
            )}
          </div>

          <div style={S.chatBody}>
            {chatMessages.map((m, i) => (
              <div key={i} style={S.chatMsg(m.role)}>
                {m.role === "ai" ? m.text.split("\n").map((line, j) => <span key={j}>{line.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\|(.*?)\|/g, "$1")}<br /></span>) : m.text}
              </div>
            ))}
            {chatLoading && (
              <div style={{ alignSelf: "flex-start", background: C.bg, borderRadius: "10px 10px 10px 2px", padding: "10px 14px", border: `1px solid ${C.border}` }}>
                <div style={{ display: "flex", gap: 4 }}>
                  {[0, 1, 2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: "#ccc", animation: `pulse 1s ${i * 0.2}s infinite` }} />)}
                </div>
                <style>{`@keyframes pulse { 0%,100% { opacity:0.3 } 50% { opacity:1 } }`}</style>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div style={S.chatFooter}>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {["Portfolio overview", "Renewals", "Expansion pipeline", "At-risk accounts"].map((sg, i) => (
                <button key={i} onClick={() => handleChat(sg)} style={{ fontSize: 10, padding: "4px 8px", borderRadius: 5, background: C.card, color: C.textSecondary, border: `1px solid ${C.border}`, cursor: "pointer" }}>{sg}</button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input style={S.chatInputField} value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleChat()} placeholder="Ask about accounts, renewals, expansion..." />
              <button style={S.chatSendBtn} onClick={() => handleChat()}>Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
