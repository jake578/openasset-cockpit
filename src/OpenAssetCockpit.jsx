import { useState, useRef, useEffect, useCallback, useMemo } from "react";

/* ── localStorage helpers ──────────────────────────────────────── */
const load = (key, fb) => { try { const v = localStorage.getItem(`oa_csm_${key}`); return v !== null ? JSON.parse(v) : fb; } catch { return fb; } };
const save = (key, val) => { try { localStorage.setItem(`oa_csm_${key}`, JSON.stringify(val)); } catch {} };

/* ── CSM Role ─────────────────────────────────────────────────── */
const CSM = { name: "Taylor Reeves", initials: "TR", title: "Customer Success Manager — OpenAsset", quarter: "Q2 2026", period: "April" };

/* ── Book Metrics ─────────────────────────────────────────────── */
const BOOK_METRICS = {
  accountCount: 186, activeAtRisk: 14, atRiskValue: 620000,
  avgHealthScore: 71, onboarding: 18, stalledOnboarding: 5,
  openTicketsTotal: 47, criticalTickets: 8,
  avgActivation: 68, decliningUsage: 22, lowTouchAtRisk: 9,
  totalManagedARR: 4200000
};

/* ── Signal types (CS-specific) ───────────────────────────────── */
const SIG = {
  usage_drop:    { label: "Usage Drop",         icon: "📉", bg: "#FCEBEB", color: "#A32D2D", source: "Mixpanel" },
  engagement:    { label: "Engagement Change",   icon: "📊", bg: "#E6F1FB", color: "#185FA5", source: "Mixpanel" },
  sentiment:     { label: "Negative Sentiment",  icon: "😟", bg: "#FCEBEB", color: "#A32D2D", source: "Gong" },
  stakeholder:   { label: "Stakeholder Change",  icon: "👤", bg: "#FFF0E6", color: "#9C4D1A", source: "LinkedIn" },
  ticket_spike:  { label: "Ticket Spike",        icon: "🎫", bg: "#FAEEDA", color: "#854F0B", source: "Zendesk" },
  low_touch:     { label: "Low-Touch Risk",      icon: "👻", bg: "#EEEDFE", color: "#534AB7", source: "System" },
  stalled:       { label: "Stalled",             icon: "⏸️", bg: "#F3F4F6", color: "#4B5563", source: "Lifecycle" },
  onboarding:    { label: "Onboarding Gap",      icon: "🚧", bg: "#FFF0E6", color: "#9C4D1A", source: "Lifecycle" },
  adoption:      { label: "Low Adoption",        icon: "📉", bg: "#FCEBEB", color: "#A32D2D", source: "Mixpanel" },
  churn_risk:    { label: "Churn Risk",          icon: "🚨", bg: "#FCEBEB", color: "#A32D2D", source: "Composite" },
};

const sig = (text, type, severity = "medium") => ({ text, type, severity, ...SIG[type] });

/* ── Lifecycle stages ─────────────────────────────────────────── */
const STAGES = ["Onboarding", "Adoption", "Growth"];
const STAGE_EXPECTED_DAYS = { Onboarding: 45, Adoption: 90, Growth: 999 };

/* ── Milestone definitions ────────────────────────────────────── */
const MILESTONES = {
  Onboarding: [
    "Kickoff call completed",
    "Admin training delivered",
    "SSO / user provisioning done",
    "Initial asset library uploaded",
    "Metadata schema configured",
    "End-user training sessions (x2)",
    "Go-live confirmation",
  ],
  Adoption: [
    "50% user activation reached",
    "First integration live (Deltek/Procore/WP)",
    "Search & tagging workflow adopted",
    "Team-level rollout to 2nd department",
    "First Gong-captured positive feedback",
    "80% user activation reached",
  ],
  Growth: [
    "QBR completed",
    "Advanced reporting enabled",
    "Cross-department expansion started",
    "Customer reference / case study",
  ],
};

/* ── Accounts (CSM Book — 42 accounts, diverse lifecycle) ─────── */
const ACCOUNTS = [
  // ── ONBOARDING ──
  { id: 1, name: "Brasfield & Gorrie", industry: "General Contractor", tier: "Enterprise", arr: 132000, licensedUsers: 120, activeUsers: 28, healthScore: 52, stage: "Onboarding", daysInStage: 38, touchModel: "High",
    champion: "Amanda Liu, Marketing Director",
    signals: [sig("Only 23% activation at day 38", "adoption", "high"), sig("Missed 2 training sessions", "onboarding", "high"), sig("Admin unresponsive to setup emails", "engagement", "medium")],
    milestones: { completed: ["Kickoff call completed", "Admin training delivered"], overdue: ["SSO / user provisioning done", "Initial asset library uploaded"], upcoming: ["Metadata schema configured"] },
    tickets: [{ subject: "SSO config not working with Okta", severity: "high", created: "2026-03-28", status: "open", replies: 3 }],
    usage: { dau: 8, weeklyUploads: 45, searches: 120, trend30d: -5 },
    featureAdoption: { search: 22, tagging: 8, sharing: 5, integrations: 0, bulkUpload: 12 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-25", note: "Amanda expressed frustration with SSO delays. IT team not prioritizing." },
      { type: "Email", date: "2026-03-27", note: "Sent SSO troubleshooting guide + escalation path." },
    ],
    sentiment: "Frustrated — SSO blocking full rollout. Amanda engaged but losing patience with IT delays.",
    recommendedActions: [
      { action: "Escalate SSO issue — offer direct call with IT Director + OpenAsset support engineer", priority: "critical" },
      { action: "Reschedule missed training sessions with confirmed calendar holds", priority: "high" },
      { action: "Send weekly onboarding progress update to maintain momentum", priority: "medium" },
    ],
  },
  { id: 2, name: "Page Southerland Page", industry: "Architecture", tier: "Mid-Market", arr: 54000, licensedUsers: 40, activeUsers: 36, healthScore: 78, stage: "Onboarding", daysInStage: 21, touchModel: "High",
    champion: "Diane Foster, Director of Marketing",
    signals: [sig("On track — 90% provisioned", "engagement", "low")],
    milestones: { completed: ["Kickoff call completed", "Admin training delivered", "SSO / user provisioning done", "Initial asset library uploaded"], overdue: [], upcoming: ["Metadata schema configured", "End-user training sessions (x2)"] },
    tickets: [],
    usage: { dau: 18, weeklyUploads: 210, searches: 480, trend30d: 35 },
    featureAdoption: { search: 55, tagging: 30, sharing: 20, integrations: 0, bulkUpload: 65 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-28", note: "Diane excited about metadata schema possibilities. Wants to tag by project type + client." },
      { type: "Training", date: "2026-03-26", note: "Admin training went well. 3 power users identified." },
    ],
    sentiment: "Very positive — Diane is proactive and organized. Power users emerging naturally.",
    recommendedActions: [
      { action: "Schedule metadata schema workshop — Diane ready to configure", priority: "high" },
      { action: "Confirm end-user training dates for next 2 weeks", priority: "medium" },
    ],
  },
  { id: 3, name: "EYP Architecture", industry: "Architecture", tier: "SMB", arr: 24000, licensedUsers: 15, activeUsers: 3, healthScore: 32, stage: "Onboarding", daysInStage: 52, touchModel: "Low",
    champion: "Greg Watts, Marketing Coordinator",
    signals: [sig("Stalled onboarding — 52 days, only 20% active", "stalled", "high"), sig("No login from admin in 14 days", "usage_drop", "high"), sig("Low-touch account showing new risk", "low_touch", "high")],
    milestones: { completed: ["Kickoff call completed"], overdue: ["Admin training delivered", "SSO / user provisioning done", "Initial asset library uploaded"], upcoming: [] },
    tickets: [{ subject: "Need help with initial setup", severity: "medium", created: "2026-03-15", status: "open", replies: 1 }],
    usage: { dau: 1, weeklyUploads: 5, searches: 12, trend30d: -40 },
    featureAdoption: { search: 8, tagging: 0, sharing: 0, integrations: 0, bulkUpload: 5 },
    recentInteractions: [
      { type: "Email", date: "2026-03-20", note: "Check-in sent — no response." },
      { type: "Gong Call", date: "2026-03-10", note: "Greg overwhelmed, said he'd 'get to it next week'. Never did." },
    ],
    sentiment: "Disengaged — Greg is solo contact, overwhelmed with other work. No exec sponsor.",
    recommendedActions: [
      { action: "Urgent rescue call — offer white-glove onboarding restart", priority: "critical" },
      { action: "Ask Greg to loop in a manager or exec for onboarding accountability", priority: "high" },
      { action: "If no response in 48h, escalate internally as churn risk", priority: "high" },
    ],
  },
  { id: 4, name: "Arcadis", industry: "Engineering", tier: "Enterprise", arr: 168000, licensedUsers: 150, activeUsers: 42, healthScore: 45, stage: "Onboarding", daysInStage: 40, touchModel: "High",
    champion: "Lisa Park, VP Digital Strategy",
    signals: [sig("28% activation at day 40 — behind", "adoption", "high"), sig("IT blocking integration rollout", "onboarding", "high"), sig("3 open tickets from onboarding", "ticket_spike", "medium")],
    milestones: { completed: ["Kickoff call completed", "Admin training delivered", "SSO / user provisioning done"], overdue: ["Initial asset library uploaded", "Metadata schema configured"], upcoming: ["End-user training sessions (x2)"] },
    tickets: [
      { subject: "Bulk upload failing over 500 files", severity: "high", created: "2026-03-26", status: "open", replies: 4 },
      { subject: "Metadata import format question", severity: "medium", created: "2026-03-27", status: "open", replies: 2 },
      { subject: "API key not working for Procore", severity: "high", created: "2026-03-29", status: "open", replies: 1 },
    ],
    usage: { dau: 15, weeklyUploads: 180, searches: 320, trend30d: 10 },
    featureAdoption: { search: 25, tagging: 12, sharing: 8, integrations: 5, bulkUpload: 30 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-29", note: "Lisa frustrated — IT team slow to approve Procore integration. Bulk upload issues slowing asset migration." },
      { type: "Email", date: "2026-03-30", note: "Shared workaround for bulk upload. Escalated Procore API issue to engineering." },
    ],
    sentiment: "Mixed — Lisa is committed but frustrated by technical blockers. Needs CS to remove obstacles.",
    recommendedActions: [
      { action: "Coordinate with Support on 3 open tickets — bundle resolution", priority: "critical" },
      { action: "Offer IT stakeholder call to unblock Procore integration", priority: "high" },
      { action: "Send bulk upload best practices guide + offer hands-on session", priority: "high" },
    ],
  },
  { id: 5, name: "Gilbane Building Co", industry: "General Contractor", tier: "Mid-Market", arr: 66000, licensedUsers: 50, activeUsers: 44, healthScore: 80, stage: "Onboarding", daysInStage: 18, touchModel: "Standard",
    champion: "Kevin Ortiz, Marketing Manager",
    signals: [],
    milestones: { completed: ["Kickoff call completed", "Admin training delivered", "SSO / user provisioning done"], overdue: [], upcoming: ["Initial asset library uploaded", "Metadata schema configured"] },
    tickets: [],
    usage: { dau: 22, weeklyUploads: 150, searches: 380, trend30d: 50 },
    featureAdoption: { search: 45, tagging: 20, sharing: 15, integrations: 0, bulkUpload: 55 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-27", note: "Kevin enthusiastic. Wants to get asset library uploaded this week." },
    ],
    sentiment: "Positive — smooth onboarding so far. Kevin is organized and responsive.",
    recommendedActions: [
      { action: "Send asset upload prep checklist — Kevin ready to start", priority: "medium" },
      { action: "Schedule metadata workshop for week 4", priority: "low" },
    ],
  },

  // ── ADOPTION ──
  { id: 6, name: "Hensel Phelps", industry: "General Contractor", tier: "Enterprise", arr: 156000, licensedUsers: 120, activeUsers: 82, healthScore: 74, stage: "Adoption", daysInStage: 55, touchModel: "High",
    champion: "David Torres, VP Marketing",
    signals: [sig("68% activation — below 80% target", "adoption", "medium"), sig("Search usage flat 3 weeks", "engagement", "medium")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)"], overdue: ["Search & tagging workflow adopted"], upcoming: ["Team-level rollout to 2nd department", "80% user activation reached"] },
    tickets: [{ subject: "Deltek sync delays", severity: "medium", created: "2026-03-25", status: "pending", replies: 5 }],
    usage: { dau: 52, weeklyUploads: 680, searches: 1800, trend30d: 2 },
    featureAdoption: { search: 58, tagging: 35, sharing: 28, integrations: 72, bulkUpload: 60 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-26", note: "David wants to push adoption in field offices. Needs simplified training for non-tech users." },
      { type: "Email", date: "2026-03-28", note: "Sent field-office quick-start guide." },
    ],
    sentiment: "Positive but adoption stalling — core team loves it, field offices haven't fully adopted.",
    recommendedActions: [
      { action: "Create field-office training plan — simplified for non-tech users", priority: "high" },
      { action: "Check in on Deltek sync issue — ensure ticket is progressing", priority: "medium" },
      { action: "Set 80% activation milestone target with David for end of month", priority: "medium" },
    ],
  },
  { id: 7, name: "Clark Construction", industry: "General Contractor", tier: "Enterprise", arr: 198000, licensedUsers: 200, activeUsers: 168, healthScore: 62, stage: "Adoption", daysInStage: 78, touchModel: "High",
    champion: "Sarah Mitchell, Marketing Director",
    signals: [sig("Champion may be leaving — LinkedIn activity", "stakeholder", "high"), sig("Usage dip -8% in 30d", "usage_drop", "high"), sig("Evaluating Bynder — competitive threat", "churn_risk", "high"), sig("Sentiment negative in last Gong call", "sentiment", "high")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted", "Team-level rollout to 2nd department"], overdue: ["80% user activation reached"], upcoming: ["First Gong-captured positive feedback"] },
    tickets: [
      { subject: "Search returning stale results", severity: "high", created: "2026-03-24", status: "open", replies: 6 },
      { subject: "Bulk download broken for shared albums", severity: "medium", created: "2026-03-27", status: "open", replies: 2 },
    ],
    usage: { dau: 72, weeklyUploads: 620, searches: 1900, trend30d: -8 },
    featureAdoption: { search: 70, tagging: 55, sharing: 40, integrations: 45, bulkUpload: 50 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-22", note: "Sarah sounded disengaged. Mentioned 'exploring options' and that CTO is looking at Bynder." },
      { type: "Email", date: "2026-03-28", note: "Sent competitive comparison doc. No reply yet." },
    ],
    sentiment: "Concerning — multiple red flags. Champion possibly leaving. CTO evaluating competitor. Usage declining.",
    recommendedActions: [
      { action: "Urgent: schedule exec alignment meeting — engage CTO James Wright directly", priority: "critical" },
      { action: "Investigate champion departure risk — build backup relationship with Amy Nguyen (Procurement)", priority: "critical" },
      { action: "Address search quality ticket ASAP — this is fueling Bynder evaluation", priority: "high" },
      { action: "Prep competitive defense against Bynder — AEC-specific differentiation", priority: "high" },
    ],
  },
  { id: 8, name: "Skanska USA", industry: "General Contractor", tier: "Enterprise", arr: 285000, licensedUsers: 300, activeUsers: 290, healthScore: 92, stage: "Adoption", daysInStage: 82, touchModel: "High",
    champion: "Patricia Hayes, CMO",
    signals: [sig("97% activation — exceptional", "engagement", "low"), sig("3 new regional offices onboarding", "engagement", "low")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted", "Team-level rollout to 2nd department", "First Gong-captured positive feedback", "80% user activation reached"], overdue: [], upcoming: [] },
    tickets: [],
    usage: { dau: 198, weeklyUploads: 3200, searches: 8900, trend30d: 18 },
    featureAdoption: { search: 92, tagging: 85, sharing: 78, integrations: 80, bulkUpload: 88 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-28", note: "Patricia effusive — presented OpenAsset ROI at industry conference. Wants to be a reference customer." },
    ],
    sentiment: "Excellent — power user community of 25, adoption spreading organically to new offices.",
    recommendedActions: [
      { action: "Move to Growth stage — all adoption milestones complete", priority: "high" },
      { action: "Engage Patricia for customer advisory board + reference program", priority: "medium" },
      { action: "Plan regional office onboarding support for 3 new locations", priority: "medium" },
    ],
  },
  { id: 9, name: "Balfour Beatty US", industry: "General Contractor", tier: "Enterprise", arr: 144000, licensedUsers: 150, activeUsers: 98, healthScore: 48, stage: "Adoption", daysInStage: 105, touchModel: "High",
    champion: "Tom Bradley, Marketing Coordinator",
    signals: [sig("65% adoption after 105 days — stalled", "stalled", "high"), sig("Champion too junior — no exec sponsor", "stakeholder", "high"), sig("Usage declining -3%/mo for 3 months", "usage_drop", "high"), sig("No QBR attendance from leadership", "engagement", "high")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)"], overdue: ["Search & tagging workflow adopted", "Team-level rollout to 2nd department", "80% user activation reached"], upcoming: [] },
    tickets: [
      { subject: "Users confused about tagging workflow", severity: "medium", created: "2026-03-20", status: "open", replies: 3 },
      { subject: "WordPress integration errors", severity: "high", created: "2026-03-22", status: "open", replies: 4 },
    ],
    usage: { dau: 45, weeklyUploads: 310, searches: 780, trend30d: -3 },
    featureAdoption: { search: 42, tagging: 18, sharing: 15, integrations: 30, bulkUpload: 35 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-18", note: "Tom trying his best but can't get VP Marketing Susan Park to attend QBR or champion internally." },
      { type: "Email", date: "2026-03-25", note: "Sent adoption playbook to Tom. Offered to present directly to Susan." },
    ],
    sentiment: "Struggling — Tom is single-threaded and lacks authority. 3 of 5 regional offices barely using product.",
    recommendedActions: [
      { action: "Get meeting with VP Marketing Susan Park — Tom cannot drive adoption alone", priority: "critical" },
      { action: "Build adoption rescue plan for 3 underperforming regional offices", priority: "critical" },
      { action: "Offer re-training sessions focused on tagging workflow (biggest gap)", priority: "high" },
      { action: "Route WordPress integration ticket to priority support", priority: "high" },
    ],
  },
  { id: 10, name: "Mortenson Construction", industry: "General Contractor", tier: "Mid-Market", arr: 84000, licensedUsers: 75, activeUsers: 72, healthScore: 85, stage: "Adoption", daysInStage: 60, touchModel: "Standard",
    champion: "Jessica Torres, Digital Marketing Lead",
    signals: [sig("Search usage +22% — strong signal", "engagement", "low"), sig("CRM integration interest", "engagement", "low")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted", "Team-level rollout to 2nd department"], overdue: [], upcoming: ["First Gong-captured positive feedback", "80% user activation reached"] },
    tickets: [],
    usage: { dau: 52, weeklyUploads: 580, searches: 1650, trend30d: 22 },
    featureAdoption: { search: 78, tagging: 62, sharing: 45, integrations: 55, bulkUpload: 70 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-26", note: "Jessica asked about CRM integration for proposal team. Very engaged." },
    ],
    sentiment: "Strong — Jessica driving adoption proactively. Search becoming embedded in daily workflow.",
    recommendedActions: [
      { action: "Demo CRM integration — Jessica requested this", priority: "high" },
      { action: "Set target for 80% activation by end of April", priority: "medium" },
    ],
  },
  { id: 11, name: "DPR Construction", industry: "General Contractor", tier: "Mid-Market", arr: 72000, licensedUsers: 50, activeUsers: 48, healthScore: 82, stage: "Adoption", daysInStage: 45, touchModel: "Standard",
    champion: "Mike Sullivan, Brand Manager",
    signals: [sig("96% activation — excellent for mid-market", "engagement", "low")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted"], overdue: [], upcoming: ["Team-level rollout to 2nd department", "80% user activation reached"] },
    tickets: [],
    usage: { dau: 38, weeklyUploads: 420, searches: 1100, trend30d: 15 },
    featureAdoption: { search: 72, tagging: 55, sharing: 40, integrations: 48, bulkUpload: 65 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-24", note: "Mike wants to expand to ops department. WordPress integration driving strong adoption." },
    ],
    sentiment: "Positive — strong champion, rapid adoption. Company growing with acquisitions.",
    recommendedActions: [
      { action: "Support ops department expansion — prep rollout plan", priority: "medium" },
      { action: "Capture success story — 96% activation is showcase-worthy", priority: "low" },
    ],
  },
  { id: 12, name: "Suffolk Construction", industry: "General Contractor", tier: "Mid-Market", arr: 60000, licensedUsers: 45, activeUsers: 22, healthScore: 44, stage: "Adoption", daysInStage: 95, touchModel: "Standard",
    champion: "Ryan Chen, Marketing Analyst",
    signals: [sig("49% adoption after 95 days — stalled", "stalled", "high"), sig("No engagement from champion in 18 days", "engagement", "high"), sig("Feature adoption very low across board", "adoption", "high")],
    milestones: { completed: ["50% user activation reached"], overdue: ["First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted", "Team-level rollout to 2nd department"], upcoming: [] },
    tickets: [{ subject: "How to set up Procore integration?", severity: "low", created: "2026-03-12", status: "open", replies: 1 }],
    usage: { dau: 12, weeklyUploads: 80, searches: 200, trend30d: -15 },
    featureAdoption: { search: 28, tagging: 10, sharing: 8, integrations: 0, bulkUpload: 20 },
    recentInteractions: [
      { type: "Email", date: "2026-03-13", note: "Check-in sent — no response." },
      { type: "Gong Call", date: "2026-03-05", note: "Ryan said team 'hasn't had time' to set up integrations. Sounds overwhelmed." },
    ],
    sentiment: "Disengaged — Ryan overwhelmed, team not using product meaningfully.",
    recommendedActions: [
      { action: "Rescue call — offer hands-on integration setup session", priority: "critical" },
      { action: "Ask Ryan to involve a manager for adoption accountability", priority: "high" },
      { action: "Propose simplified getting-started path — reduce time-to-value", priority: "high" },
    ],
  },

  // ── GROWTH ──
  { id: 13, name: "Turner Construction", industry: "General Contractor", tier: "Enterprise", arr: 240000, licensedUsers: 250, activeUsers: 235, healthScore: 90, stage: "Growth", daysInStage: 120, touchModel: "High",
    champion: "Emily Warren, SVP Marketing & Communications",
    signals: [sig("94% activation", "engagement", "low"), sig("Requesting API access for custom portal", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [],
    usage: { dau: 145, weeklyUploads: 2800, searches: 7500, trend30d: 8 },
    featureAdoption: { search: 90, tagging: 82, sharing: 75, integrations: 85, bulkUpload: 88 },
    recentInteractions: [
      { type: "QBR", date: "2026-03-15", note: "Excellent QBR. Emily asked about API for a custom project portal. Wants to be a reference customer." },
    ],
    sentiment: "Excellent — deeply embedded in workflows. Emily is a vocal advocate.",
    recommendedActions: [
      { action: "Coordinate API access evaluation with product team", priority: "medium" },
      { action: "Invite Emily to reference program + customer advisory board", priority: "medium" },
    ],
  },
  { id: 14, name: "AECOM", industry: "Engineering", tier: "Enterprise", arr: 210000, licensedUsers: 220, activeUsers: 185, healthScore: 76, stage: "Growth", daysInStage: 90, touchModel: "High",
    champion: "Robert Kim, Director of Brand",
    signals: [sig("84% activation — solid", "engagement", "low"), sig("Recurring search performance complaints", "ticket_spike", "medium")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: ["Cross-department expansion started"], upcoming: ["Customer reference / case study"] },
    tickets: [
      { subject: "Search slow with large libraries (50K+ assets)", severity: "high", created: "2026-03-20", status: "open", replies: 7 },
      { subject: "Reporting dashboard loading timeout", severity: "medium", created: "2026-03-28", status: "open", replies: 2 },
    ],
    usage: { dau: 110, weeklyUploads: 1800, searches: 5200, trend30d: -2 },
    featureAdoption: { search: 82, tagging: 70, sharing: 60, integrations: 65, bulkUpload: 75 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-25", note: "Robert flagged search performance as #1 issue. Said team is 'working around it' — not a good sign." },
    ],
    sentiment: "Positive overall but search performance is eroding confidence. Need to address before it becomes churn risk.",
    recommendedActions: [
      { action: "Escalate search performance ticket — this is their #1 pain point", priority: "critical" },
      { action: "Coordinate with support on reporting timeout issue", priority: "high" },
      { action: "Plan cross-department expansion once technical issues resolved", priority: "medium" },
    ],
  },
  { id: 15, name: "Whiting-Turner", industry: "General Contractor", tier: "Enterprise", arr: 132000, licensedUsers: 130, activeUsers: 128, healthScore: 88, stage: "Growth", daysInStage: 150, touchModel: "High",
    champion: "Nicole Adams, VP Communications",
    signals: [sig("Safety dept adopting organically — expansion signal", "engagement", "low"), sig("98% activation", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started", "Customer reference / case study"], overdue: [], upcoming: [] },
    tickets: [],
    usage: { dau: 78, weeklyUploads: 890, searches: 2400, trend30d: 10 },
    featureAdoption: { search: 88, tagging: 80, sharing: 72, integrations: 75, bulkUpload: 82 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-20", note: "Nicole mentioned safety dept started using OA for incident photos + documentation. Organic expansion." },
    ],
    sentiment: "Excellent — product expanding into new use cases. Nicole is a strong executive sponsor.",
    recommendedActions: [
      { action: "Explore safety dept use case — potential case study + expansion", priority: "medium" },
      { action: "Begin early renewal conversations — lock favorable multi-year terms", priority: "low" },
    ],
  },
  { id: 16, name: "Holder Construction", industry: "General Contractor", tier: "SMB", arr: 36000, licensedUsers: 25, activeUsers: 14, healthScore: 38, stage: "Growth", daysInStage: 180, touchModel: "Low",
    champion: "Greg Simmons, Marketing Coordinator",
    signals: [sig("56% adoption — declining steadily", "usage_drop", "high"), sig("Single-threaded — only 1 contact", "stakeholder", "high"), sig("Skipped last 2 QBRs", "engagement", "high"), sig("Low-touch at risk — needs intervention", "low_touch", "high"), sig("Churn risk — engagement collapsing", "churn_risk", "high")],
    milestones: { completed: ["QBR completed"], overdue: ["Advanced reporting enabled", "Cross-department expansion started"], upcoming: [] },
    tickets: [],
    usage: { dau: 5, weeklyUploads: 25, searches: 60, trend30d: -18 },
    featureAdoption: { search: 30, tagging: 10, sharing: 5, integrations: 0, bulkUpload: 15 },
    recentInteractions: [
      { type: "Email", date: "2026-03-15", note: "QBR invite sent — no response." },
      { type: "Email", date: "2026-03-01", note: "Check-in — no response." },
    ],
    sentiment: "Disengaged — Greg is the only contact and has gone silent. Product never fully embedded in team workflows.",
    recommendedActions: [
      { action: "Urgent outreach — call Greg directly, understand if they intend to continue", priority: "critical" },
      { action: "Offer complimentary re-onboarding to rescue adoption", priority: "critical" },
      { action: "If no response in 48h, flag as likely churn for internal review", priority: "high" },
    ],
  },
  { id: 17, name: "Gensler", industry: "Architecture", tier: "Enterprise", arr: 195000, licensedUsers: 180, activeUsers: 172, healthScore: 86, stage: "Growth", daysInStage: 200, touchModel: "High",
    champion: "Maria Rodriguez, Global Head of Marketing",
    signals: [sig("96% activation", "engagement", "low"), sig("Requesting multi-region support", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started", "Customer reference / case study"], overdue: [], upcoming: [] },
    tickets: [{ subject: "Multi-region asset library permissions", severity: "medium", created: "2026-03-29", status: "open", replies: 1 }],
    usage: { dau: 105, weeklyUploads: 1600, searches: 4800, trend30d: 5 },
    featureAdoption: { search: 90, tagging: 85, sharing: 80, integrations: 72, bulkUpload: 85 },
    recentInteractions: [
      { type: "QBR", date: "2026-03-18", note: "Maria wants to roll out to APAC and EMEA offices. Needs multi-region permissions." },
    ],
    sentiment: "Excellent — deeply embedded. Expansion into global offices is a strong signal.",
    recommendedActions: [
      { action: "Coordinate with product on multi-region permissions request", priority: "high" },
      { action: "Plan APAC/EMEA rollout support", priority: "medium" },
    ],
  },
  { id: 18, name: "HDR Inc", industry: "Engineering", tier: "Enterprise", arr: 175000, licensedUsers: 160, activeUsers: 130, healthScore: 70, stage: "Growth", daysInStage: 110, touchModel: "High",
    champion: "Alan Cooper, VP Marketing",
    signals: [sig("81% activation but engagement flat 4 weeks", "engagement", "medium"), sig("New CTO — stakeholder change", "stakeholder", "medium")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: ["Cross-department expansion started"], upcoming: ["Customer reference / case study"] },
    tickets: [{ subject: "Reporting export CSV format issue", severity: "low", created: "2026-03-26", status: "pending", replies: 3 }],
    usage: { dau: 75, weeklyUploads: 900, searches: 2800, trend30d: 0 },
    featureAdoption: { search: 75, tagging: 60, sharing: 50, integrations: 55, bulkUpload: 65 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-22", note: "Alan mentioned new CTO starting next month. Wants to make sure we're positioned well." },
    ],
    sentiment: "Stable but watch for CTO transition. Engagement needs a boost to reach next level.",
    recommendedActions: [
      { action: "Prepare executive briefing for incoming CTO — position value early", priority: "high" },
      { action: "Push cross-department expansion to drive engagement back up", priority: "medium" },
      { action: "Schedule intro meeting with new CTO when they start", priority: "medium" },
    ],
  },
  { id: 19, name: "HKS Architects", industry: "Architecture", tier: "Mid-Market", arr: 78000, licensedUsers: 65, activeUsers: 60, healthScore: 82, stage: "Growth", daysInStage: 130, touchModel: "Standard",
    champion: "Priya Sharma, Director of Communications",
    signals: [],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [],
    usage: { dau: 38, weeklyUploads: 420, searches: 1200, trend30d: 6 },
    featureAdoption: { search: 80, tagging: 68, sharing: 55, integrations: 50, bulkUpload: 72 },
    recentInteractions: [
      { type: "Email", date: "2026-03-25", note: "Priya shared that teams love the tagging workflow. Wants to explore customer reference." },
    ],
    sentiment: "Solid — steady growth, happy champion.",
    recommendedActions: [
      { action: "Follow up on reference/case study opportunity with Priya", priority: "medium" },
      { action: "Routine QBR check-in — all healthy", priority: "low" },
    ],
  },
  { id: 20, name: "Kiewit Corporation", industry: "General Contractor", tier: "Enterprise", arr: 220000, licensedUsers: 200, activeUsers: 155, healthScore: 64, stage: "Growth", daysInStage: 160, touchModel: "High",
    champion: "Derek Wang, Director of Digital",
    signals: [sig("78% activation — below target for Growth stage", "adoption", "medium"), sig("Engagement declining -5% over 60 days", "usage_drop", "medium"), sig("2 departments still not onboarded", "engagement", "medium")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: ["Cross-department expansion started"], upcoming: ["Customer reference / case study"] },
    tickets: [{ subject: "Permission groups not working correctly", severity: "medium", created: "2026-03-28", status: "open", replies: 2 }],
    usage: { dau: 88, weeklyUploads: 1100, searches: 3200, trend30d: -5 },
    featureAdoption: { search: 72, tagging: 55, sharing: 42, integrations: 60, bulkUpload: 58 },
    recentInteractions: [
      { type: "Gong Call", date: "2026-03-20", note: "Derek acknowledged 2 departments haven't adopted. Said it's a 'resource issue'. Internal politics may be a factor." },
    ],
    sentiment: "Mixed — core users engaged but expansion stalled. Engagement slightly declining.",
    recommendedActions: [
      { action: "Offer targeted onboarding for 2 remaining departments", priority: "high" },
      { action: "Investigate engagement decline — are core users hitting friction?", priority: "high" },
      { action: "Address permission groups ticket — may be blocking department rollout", priority: "medium" },
    ],
  },

  // ── Additional accounts to fill out book (lower detail for low-touch) ──
  { id: 21, name: "Walsh Group", industry: "General Contractor", tier: "Mid-Market", arr: 60000, licensedUsers: 50, activeUsers: 44, healthScore: 76, stage: "Growth", daysInStage: 100, touchModel: "Standard",
    champion: "Chris Park, Marketing Lead", signals: [], milestones: { completed: ["QBR completed"], overdue: [], upcoming: ["Advanced reporting enabled"] },
    tickets: [], usage: { dau: 28, weeklyUploads: 300, searches: 850, trend30d: 4 }, featureAdoption: { search: 65, tagging: 50, sharing: 38, integrations: 42, bulkUpload: 55 },
    recentInteractions: [{ type: "Email", date: "2026-03-22", note: "Routine check-in — all good." }], sentiment: "Stable — no flags.", recommendedActions: [{ action: "Routine QBR scheduling", priority: "low" }],
  },
  { id: 22, name: "PCL Construction", industry: "General Contractor", tier: "Enterprise", arr: 180000, licensedUsers: 170, activeUsers: 142, healthScore: 73, stage: "Growth", daysInStage: 140, touchModel: "High",
    champion: "Sandra Lee, VP Brand", signals: [sig("84% activation — slightly below target", "adoption", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: ["Cross-department expansion started"], upcoming: [] },
    tickets: [{ subject: "Slow asset preview loading", severity: "low", created: "2026-03-27", status: "open", replies: 1 }], usage: { dau: 82, weeklyUploads: 1050, searches: 3000, trend30d: 1 }, featureAdoption: { search: 78, tagging: 62, sharing: 50, integrations: 58, bulkUpload: 68 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-20", note: "Sandra wants to push into construction management team." }], sentiment: "Positive but expansion stalled.",
    recommendedActions: [{ action: "Help Sandra build internal business case for CM team adoption", priority: "medium" }],
  },
  { id: 23, name: "Swinerton", industry: "General Contractor", tier: "Mid-Market", arr: 48000, licensedUsers: 35, activeUsers: 31, healthScore: 80, stage: "Adoption", daysInStage: 50, touchModel: "Standard",
    champion: "Ava Martin, Marketing Coordinator", signals: [],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)"], overdue: [], upcoming: ["Search & tagging workflow adopted"] },
    tickets: [], usage: { dau: 20, weeklyUploads: 180, searches: 520, trend30d: 12 }, featureAdoption: { search: 55, tagging: 35, sharing: 25, integrations: 40, bulkUpload: 50 },
    recentInteractions: [{ type: "Email", date: "2026-03-26", note: "Sent tagging best practices guide." }], sentiment: "On track — steady adoption.",
    recommendedActions: [{ action: "Follow up on tagging adoption — send best practices", priority: "medium" }],
  },
  { id: 24, name: "McCarthy Building", industry: "General Contractor", tier: "Mid-Market", arr: 54000, licensedUsers: 40, activeUsers: 18, healthScore: 40, stage: "Adoption", daysInStage: 88, touchModel: "Standard",
    champion: "Jordan Ellis, Marketing Assistant",
    signals: [sig("45% adoption after 88 days — at risk", "stalled", "high"), sig("Champion very junior", "stakeholder", "medium"), sig("No integration set up", "adoption", "medium")],
    milestones: { completed: ["50% user activation reached"], overdue: ["First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted"], upcoming: [] },
    tickets: [{ subject: "Need training on metadata setup", severity: "low", created: "2026-03-18", status: "open", replies: 0 }],
    usage: { dau: 10, weeklyUploads: 60, searches: 150, trend30d: -10 }, featureAdoption: { search: 22, tagging: 8, sharing: 5, integrations: 0, bulkUpload: 18 },
    recentInteractions: [{ type: "Email", date: "2026-03-20", note: "Jordan asked for help — ticket opened but no follow-up." }], sentiment: "Struggling — junior champion, stalled adoption.",
    recommendedActions: [{ action: "Schedule rescue call with Jordan + ask for manager involvement", priority: "critical" }, { action: "Offer guided integration setup session", priority: "high" }],
  },
  { id: 25, name: "Webcor Builders", industry: "General Contractor", tier: "Mid-Market", arr: 66000, licensedUsers: 55, activeUsers: 50, healthScore: 78, stage: "Growth", daysInStage: 95, touchModel: "Standard",
    champion: "Nina Patel, Senior Marketing Manager", signals: [],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: [], upcoming: ["Cross-department expansion started"] },
    tickets: [], usage: { dau: 32, weeklyUploads: 380, searches: 1050, trend30d: 3 }, featureAdoption: { search: 72, tagging: 58, sharing: 42, integrations: 50, bulkUpload: 62 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-24", note: "Nina happy — wants to get proposal team using OA." }], sentiment: "Positive — steady and growing.",
    recommendedActions: [{ action: "Support proposal team rollout", priority: "medium" }],
  },
  { id: 26, name: "Structure Tone", industry: "General Contractor", tier: "Mid-Market", arr: 48000, licensedUsers: 35, activeUsers: 12, healthScore: 35, stage: "Adoption", daysInStage: 110, touchModel: "Low",
    champion: "Dave Butler, Marketing Coordinator",
    signals: [sig("34% adoption after 110 days — critical", "stalled", "high"), sig("No engagement in 21 days", "engagement", "high"), sig("Low-touch at risk", "low_touch", "high"), sig("Usage down -22%", "usage_drop", "high")],
    milestones: { completed: ["50% user activation reached"], overdue: ["First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted", "Team-level rollout to 2nd department"], upcoming: [] },
    tickets: [], usage: { dau: 5, weeklyUploads: 30, searches: 75, trend30d: -22 }, featureAdoption: { search: 18, tagging: 5, sharing: 2, integrations: 0, bulkUpload: 10 },
    recentInteractions: [{ type: "Email", date: "2026-03-10", note: "Check-in — no response." }], sentiment: "Silent — likely churn risk.",
    recommendedActions: [{ action: "Emergency outreach — phone call + email to Dave", priority: "critical" }, { action: "If no response, flag as churn risk", priority: "high" }],
  },
  { id: 27, name: "Lendlease", industry: "Real Estate Developer", tier: "Enterprise", arr: 192000, licensedUsers: 180, activeUsers: 165, healthScore: 84, stage: "Growth", daysInStage: 170, touchModel: "High",
    champion: "Victoria Chen, Head of Brand",
    signals: [sig("92% activation", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [], usage: { dau: 95, weeklyUploads: 1200, searches: 3600, trend30d: 4 }, featureAdoption: { search: 85, tagging: 78, sharing: 65, integrations: 70, bulkUpload: 80 },
    recentInteractions: [{ type: "QBR", date: "2026-03-12", note: "Victoria happy — interested in being a reference customer." }], sentiment: "Strong — stable and growing.",
    recommendedActions: [{ action: "Follow up on reference opportunity", priority: "medium" }, { action: "Plan next QBR", priority: "low" }],
  },
  { id: 28, name: "WSP Global", industry: "Engineering", tier: "Enterprise", arr: 165000, licensedUsers: 150, activeUsers: 110, healthScore: 62, stage: "Growth", daysInStage: 130, touchModel: "High",
    champion: "Thomas Wright, Director of Marketing",
    signals: [sig("73% activation — below Growth target", "adoption", "medium"), sig("Engagement declining -7% over 60d", "usage_drop", "medium"), sig("Key stakeholder on leave", "stakeholder", "medium")],
    milestones: { completed: ["QBR completed"], overdue: ["Advanced reporting enabled", "Cross-department expansion started"], upcoming: [] },
    tickets: [{ subject: "SSO intermittent failures", severity: "high", created: "2026-03-25", status: "open", replies: 5 }], usage: { dau: 60, weeklyUploads: 700, searches: 2100, trend30d: -7 }, featureAdoption: { search: 65, tagging: 48, sharing: 35, integrations: 42, bulkUpload: 55 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-22", note: "Thomas mentioned VP of Brand is on medical leave for 2 months. He's covering." }], sentiment: "Uncertain — stakeholder absence creating drift.",
    recommendedActions: [{ action: "Prioritize SSO ticket — reliability issues erode trust", priority: "critical" }, { action: "Increase check-in cadence while VP is out", priority: "high" }, { action: "Help Thomas make the case for reporting enablement", priority: "medium" }],
  },
  { id: 29, name: "Arup Group", industry: "Engineering", tier: "Enterprise", arr: 200000, licensedUsers: 190, activeUsers: 178, healthScore: 88, stage: "Growth", daysInStage: 180, touchModel: "High",
    champion: "James Chen, Global Digital Director",
    signals: [sig("94% activation", "engagement", "low"), sig("Exploring AI tagging features", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started", "Customer reference / case study"], overdue: [], upcoming: [] },
    tickets: [], usage: { dau: 110, weeklyUploads: 1500, searches: 4500, trend30d: 6 }, featureAdoption: { search: 88, tagging: 82, sharing: 70, integrations: 78, bulkUpload: 85 },
    recentInteractions: [{ type: "QBR", date: "2026-03-19", note: "James enthusiastic about AI tagging roadmap. Wants early access." }], sentiment: "Excellent — power user, engaged executive.",
    recommendedActions: [{ action: "Connect James with product team for AI tagging beta", priority: "medium" }, { action: "Routine health check — all strong", priority: "low" }],
  },
  { id: 30, name: "HOK", industry: "Architecture", tier: "Enterprise", arr: 188000, licensedUsers: 175, activeUsers: 160, healthScore: 83, stage: "Growth", daysInStage: 140, touchModel: "High",
    champion: "Melissa Park, VP Brand & Communications",
    signals: [sig("91% activation", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: ["Customer reference / case study"], upcoming: [] },
    tickets: [{ subject: "Feature request: AI auto-tagging", severity: "low", created: "2026-03-28", status: "open", replies: 1 }], usage: { dau: 98, weeklyUploads: 1300, searches: 3800, trend30d: 3 }, featureAdoption: { search: 85, tagging: 75, sharing: 68, integrations: 62, bulkUpload: 78 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-25", note: "Melissa asked about AI tagging. Also wants to finalize case study." }], sentiment: "Strong — happy and engaged.",
    recommendedActions: [{ action: "Follow up on case study — Melissa ready to move forward", priority: "medium" }, { action: "Share AI tagging roadmap timeline", priority: "low" }],
  },
  { id: 31, name: "Perkins&Will", industry: "Architecture", tier: "Mid-Market", arr: 72000, licensedUsers: 60, activeUsers: 55, healthScore: 80, stage: "Growth", daysInStage: 115, touchModel: "Standard",
    champion: "Laura Kim, Marketing Director", signals: [],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled"], overdue: [], upcoming: ["Cross-department expansion started"] },
    tickets: [], usage: { dau: 34, weeklyUploads: 400, searches: 1100, trend30d: 5 }, featureAdoption: { search: 75, tagging: 62, sharing: 48, integrations: 52, bulkUpload: 65 },
    recentInteractions: [{ type: "Email", date: "2026-03-24", note: "Routine check-in — all good." }], sentiment: "Stable.",
    recommendedActions: [{ action: "Routine — schedule next QBR", priority: "low" }],
  },
  { id: 32, name: "SmithGroup", industry: "Architecture", tier: "Mid-Market", arr: 60000, licensedUsers: 50, activeUsers: 42, healthScore: 72, stage: "Adoption", daysInStage: 65, touchModel: "Standard",
    champion: "Rachel Nguyen, Communications Manager",
    signals: [sig("84% activation — good progress", "engagement", "low")],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted"], overdue: [], upcoming: ["Team-level rollout to 2nd department"] },
    tickets: [], usage: { dau: 25, weeklyUploads: 280, searches: 750, trend30d: 8 }, featureAdoption: { search: 68, tagging: 50, sharing: 35, integrations: 45, bulkUpload: 58 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-22", note: "Rachel wants to expand to interiors team." }], sentiment: "Positive — adoption progressing well.",
    recommendedActions: [{ action: "Support interiors team rollout planning", priority: "medium" }],
  },
  { id: 33, name: "Stantec", industry: "Engineering", tier: "Enterprise", arr: 150000, licensedUsers: 140, activeUsers: 105, healthScore: 65, stage: "Growth", daysInStage: 120, touchModel: "High",
    champion: "Michael Torres, Marketing VP",
    signals: [sig("75% activation — needs improvement for Enterprise", "adoption", "medium"), sig("3 tickets open — mixed themes", "ticket_spike", "medium")],
    milestones: { completed: ["QBR completed"], overdue: ["Advanced reporting enabled", "Cross-department expansion started"], upcoming: [] },
    tickets: [
      { subject: "Integration with Newforma failing", severity: "high", created: "2026-03-24", status: "open", replies: 4 },
      { subject: "User permissions inconsistent", severity: "medium", created: "2026-03-26", status: "open", replies: 2 },
      { subject: "Asset preview not loading for PDFs", severity: "medium", created: "2026-03-29", status: "open", replies: 1 },
    ],
    usage: { dau: 62, weeklyUploads: 800, searches: 2200, trend30d: -3 }, featureAdoption: { search: 68, tagging: 52, sharing: 38, integrations: 35, bulkUpload: 55 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-25", note: "Michael frustrated with Newforma integration. Said it was a key selling point." }], sentiment: "Mixed — integration issues undermining confidence.",
    recommendedActions: [{ action: "Escalate Newforma integration ticket — this was a key buying reason", priority: "critical" }, { action: "Bundle ticket resolution — coordinate with support", priority: "high" }, { action: "Plan adoption push once technical issues resolved", priority: "medium" }],
  },
  { id: 34, name: "Jacobs Engineering", industry: "Engineering", tier: "Enterprise", arr: 185000, licensedUsers: 175, activeUsers: 162, healthScore: 85, stage: "Growth", daysInStage: 160, touchModel: "High",
    champion: "Karen Wells, Director of Digital Marketing",
    signals: [sig("93% activation — strong", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [], usage: { dau: 95, weeklyUploads: 1350, searches: 4000, trend30d: 4 }, featureAdoption: { search: 85, tagging: 78, sharing: 65, integrations: 72, bulkUpload: 80 },
    recentInteractions: [{ type: "QBR", date: "2026-03-15", note: "Karen very happy. Exploring additional use cases for environmental team." }], sentiment: "Excellent.",
    recommendedActions: [{ action: "Support environmental team exploration", priority: "medium" }, { action: "Follow up on case study", priority: "low" }],
  },
  { id: 35, name: "Callison RTKL", industry: "Architecture", tier: "Mid-Market", arr: 54000, licensedUsers: 40, activeUsers: 35, healthScore: 75, stage: "Adoption", daysInStage: 55, touchModel: "Standard",
    champion: "Sophie Anderson, Brand Manager", signals: [],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)"], overdue: [], upcoming: ["Search & tagging workflow adopted", "Team-level rollout to 2nd department"] },
    tickets: [], usage: { dau: 22, weeklyUploads: 200, searches: 580, trend30d: 10 }, featureAdoption: { search: 60, tagging: 38, sharing: 28, integrations: 42, bulkUpload: 52 },
    recentInteractions: [{ type: "Email", date: "2026-03-25", note: "Sent tagging workflow guide." }], sentiment: "On track.",
    recommendedActions: [{ action: "Push tagging workflow adoption", priority: "medium" }],
  },
  { id: 36, name: "CBRE Group", industry: "Real Estate Developer", tier: "Enterprise", arr: 210000, licensedUsers: 200, activeUsers: 180, healthScore: 81, stage: "Growth", daysInStage: 135, touchModel: "High",
    champion: "Daniel Kim, SVP Marketing",
    signals: [sig("90% activation", "engagement", "low"), sig("Requesting custom reporting", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [{ subject: "Custom report template request", severity: "low", created: "2026-03-27", status: "open", replies: 2 }], usage: { dau: 108, weeklyUploads: 1400, searches: 4200, trend30d: 3 }, featureAdoption: { search: 82, tagging: 72, sharing: 62, integrations: 68, bulkUpload: 75 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-26", note: "Daniel wants custom reporting for quarterly board decks." }], sentiment: "Positive — engaged executive sponsor.",
    recommendedActions: [{ action: "Explore custom reporting options with product team", priority: "medium" }, { action: "Plan case study", priority: "low" }],
  },
  { id: 37, name: "JLL", industry: "Real Estate Developer", tier: "Enterprise", arr: 170000, licensedUsers: 160, activeUsers: 120, healthScore: 60, stage: "Growth", daysInStage: 145, touchModel: "High",
    champion: "Amy Foster, Head of Digital",
    signals: [sig("75% activation — below target", "adoption", "medium"), sig("Engagement down -8% in 60d", "usage_drop", "medium"), sig("Champion distracted by reorg", "stakeholder", "medium")],
    milestones: { completed: ["QBR completed"], overdue: ["Advanced reporting enabled", "Cross-department expansion started"], upcoming: [] },
    tickets: [{ subject: "API rate limiting issues", severity: "high", created: "2026-03-23", status: "open", replies: 6 }], usage: { dau: 65, weeklyUploads: 750, searches: 2300, trend30d: -8 }, featureAdoption: { search: 62, tagging: 45, sharing: 32, integrations: 48, bulkUpload: 52 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-21", note: "Amy mentioned company reorg underway. She may move teams." }], sentiment: "Uncertain — reorg creating instability.",
    recommendedActions: [{ action: "Resolve API rate limiting issue — affecting daily workflows", priority: "critical" }, { action: "Build relationships with other stakeholders as backup", priority: "high" }, { action: "Increase cadence — reorg is a churn risk", priority: "high" }],
  },
  { id: 38, name: "Fluor Corporation", industry: "Engineering", tier: "Enterprise", arr: 195000, licensedUsers: 185, activeUsers: 170, healthScore: 82, stage: "Growth", daysInStage: 155, touchModel: "High",
    champion: "Robert Zhang, VP Communications",
    signals: [sig("92% activation", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started"], overdue: [], upcoming: ["Customer reference / case study"] },
    tickets: [], usage: { dau: 100, weeklyUploads: 1300, searches: 3900, trend30d: 2 }, featureAdoption: { search: 84, tagging: 75, sharing: 62, integrations: 70, bulkUpload: 78 },
    recentInteractions: [{ type: "QBR", date: "2026-03-18", note: "Good QBR. Robert interested in exploring proposal automation." }], sentiment: "Strong.",
    recommendedActions: [{ action: "Share proposal automation best practices", priority: "medium" }, { action: "Follow up on case study", priority: "low" }],
  },
  { id: 39, name: "Bechtel", industry: "Engineering", tier: "Enterprise", arr: 250000, licensedUsers: 240, activeUsers: 220, healthScore: 87, stage: "Growth", daysInStage: 190, touchModel: "High",
    champion: "Patricia Gomez, Chief Brand Officer",
    signals: [sig("92% activation", "engagement", "low"), sig("Requesting enterprise SSO changes", "engagement", "low")],
    milestones: { completed: ["QBR completed", "Advanced reporting enabled", "Cross-department expansion started", "Customer reference / case study"], overdue: [], upcoming: [] },
    tickets: [{ subject: "Enterprise SSO policy update needed", severity: "medium", created: "2026-03-28", status: "open", replies: 2 }], usage: { dau: 135, weeklyUploads: 2200, searches: 6500, trend30d: 5 }, featureAdoption: { search: 90, tagging: 82, sharing: 72, integrations: 80, bulkUpload: 85 },
    recentInteractions: [{ type: "QBR", date: "2026-03-10", note: "Patricia effusive. Bechtel fully committed — wants 3-year renewal discussion." }], sentiment: "Excellent — flagship account.",
    recommendedActions: [{ action: "Coordinate SSO policy update with IT", priority: "medium" }, { action: "Begin 3-year renewal conversation", priority: "medium" }],
  },
  { id: 40, name: "Cushman & Wakefield", industry: "Real Estate Developer", tier: "Mid-Market", arr: 72000, licensedUsers: 60, activeUsers: 38, healthScore: 55, stage: "Adoption", daysInStage: 75, touchModel: "Standard",
    champion: "Tina Brooks, Marketing Manager",
    signals: [sig("63% activation at day 75 — behind", "adoption", "medium"), sig("Low integration adoption", "adoption", "medium")],
    milestones: { completed: ["50% user activation reached"], overdue: ["First integration live (Deltek/Procore/WP)"], upcoming: ["Search & tagging workflow adopted"] },
    tickets: [{ subject: "Need help connecting Salesforce", severity: "medium", created: "2026-03-26", status: "open", replies: 2 }], usage: { dau: 18, weeklyUploads: 150, searches: 400, trend30d: -2 }, featureAdoption: { search: 42, tagging: 22, sharing: 15, integrations: 8, bulkUpload: 35 },
    recentInteractions: [{ type: "Gong Call", date: "2026-03-24", note: "Tina wants Salesforce integration. Not sure how to set it up." }], sentiment: "Lukewarm — needs more hands-on support.",
    recommendedActions: [{ action: "Schedule guided Salesforce integration setup session", priority: "high" }, { action: "Push tagging adoption — send workflow guide", priority: "medium" }],
  },
  { id: 41, name: "Specialty Contractors Inc", industry: "Specialty Contractor", tier: "SMB", arr: 24000, licensedUsers: 15, activeUsers: 8, healthScore: 42, stage: "Adoption", daysInStage: 90, touchModel: "Low",
    champion: "Jason Reed, Office Manager",
    signals: [sig("53% adoption at day 90 — stalled", "stalled", "high"), sig("Low-touch risk — needs check-in", "low_touch", "high"), sig("No login from champion in 12 days", "usage_drop", "medium")],
    milestones: { completed: ["50% user activation reached"], overdue: ["First integration live (Deltek/Procore/WP)", "Search & tagging workflow adopted"], upcoming: [] },
    tickets: [], usage: { dau: 3, weeklyUploads: 15, searches: 40, trend30d: -15 }, featureAdoption: { search: 20, tagging: 5, sharing: 2, integrations: 0, bulkUpload: 12 },
    recentInteractions: [{ type: "Email", date: "2026-03-18", note: "Check-in — no response." }], sentiment: "Disengaged.",
    recommendedActions: [{ action: "Proactive outreach — offer re-onboarding", priority: "critical" }, { action: "If no response, flag as churn risk", priority: "high" }],
  },
  { id: 42, name: "Pinnacle Engineering", industry: "Engineering", tier: "SMB", arr: 30000, licensedUsers: 20, activeUsers: 18, healthScore: 78, stage: "Adoption", daysInStage: 40, touchModel: "Low",
    champion: "Beth Collins, Marketing Lead",
    signals: [],
    milestones: { completed: ["50% user activation reached", "First integration live (Deltek/Procore/WP)"], overdue: [], upcoming: ["Search & tagging workflow adopted"] },
    tickets: [], usage: { dau: 12, weeklyUploads: 90, searches: 250, trend30d: 8 }, featureAdoption: { search: 55, tagging: 30, sharing: 20, integrations: 35, bulkUpload: 45 },
    recentInteractions: [{ type: "Email", date: "2026-03-26", note: "Beth happy — small team but engaged." }], sentiment: "Positive for SMB.",
    recommendedActions: [{ action: "Guide tagging workflow adoption", priority: "low" }],
  },
];

/* ── Derived data ─────────────────────────────────────────────── */
const getAtRisk = () => ACCOUNTS.filter(a => a.signals.some(s => s.severity === "high")).sort((a, b) => a.healthScore - b.healthScore);
const getByStage = (stage) => ACCOUNTS.filter(a => a.stage === stage);
const getAllSignals = () => ACCOUNTS.flatMap(a => a.signals.filter(s => s.severity !== "low").map(s => ({ ...s, account: a })));
const getAllTickets = () => ACCOUNTS.flatMap(a => (a.tickets || []).map(t => ({ ...t, account: a })));
const getAllActions = () => ACCOUNTS.flatMap(a => (a.recommendedActions || []).map(r => ({ ...r, account: a })));
const getStalled = () => ACCOUNTS.filter(a => a.daysInStage > (STAGE_EXPECTED_DAYS[a.stage] || 999) * 1.1);

/* ────────────────────────────────────────────────────────────────
   STYLES
   ──────────────────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
:root{--bg:#F8F9FB;--card:#FFFFFF;--border:#E5E7EB;--border2:#D1D5DB;--text:#111827;--text2:#4B5563;--text3:#9CA3AF;--blue:#2563EB;--blue-bg:#EFF6FF;--green:#059669;--green-bg:#ECFDF5;--amber:#D97706;--amber-bg:#FFFBEB;--red:#DC2626;--red-bg:#FEF2F2;--purple:#7C3AED;--purple-bg:#F5F3FF;--radius:10px;--shadow:0 1px 3px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04)}
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Inter',system-ui,sans-serif;background:var(--bg);color:var(--text);font-size:13px;line-height:1.5;-webkit-font-smoothing:antialiased}

.csm-app{display:flex;height:100vh;overflow:hidden}
.csm-sidebar{width:250px;background:var(--card);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0}
.csm-sidebar-head{padding:20px 16px 8px}
.csm-logo{display:flex;align-items:center;gap:10px}
.csm-logo-icon{width:36px;height:36px;background:linear-gradient(135deg,#2563EB,#7C3AED);border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#fff}
.csm-logo-title{font-weight:700;font-size:14px;color:var(--text)}
.csm-logo-sub{font-size:11px;color:var(--text3)}

.csm-search-btn{display:flex;align-items:center;gap:8px;margin:10px 12px;padding:8px 12px;background:var(--bg);border:1px solid var(--border);border-radius:var(--radius);color:var(--text3);font-size:12px;cursor:pointer;transition:.15s}
.csm-search-btn:hover{border-color:var(--border2)}
.csm-search-btn kbd{margin-left:auto;background:var(--card);padding:1px 6px;border-radius:4px;font-size:10px;border:1px solid var(--border)}

.csm-nav{flex:1;padding:8px;display:flex;flex-direction:column;gap:1px;overflow-y:auto}
.csm-nav-item{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;border:none;background:none;color:var(--text2);font-size:13px;cursor:pointer;transition:.15s;width:100%;text-align:left;font-family:inherit}
.csm-nav-item:hover{background:var(--bg);color:var(--text)}
.csm-nav-item.active{background:var(--blue-bg);color:var(--blue);font-weight:500}
.csm-nav-item kbd{margin-left:auto;font-size:10px;color:var(--text3);background:var(--bg);padding:1px 5px;border-radius:3px;border:1px solid var(--border);font-family:inherit}

.csm-sidebar-foot{padding:10px 12px;border-top:1px solid var(--border);font-size:11px;color:var(--text3)}
.csm-sidebar-foot button{background:none;border:none;color:var(--text3);font-size:11px;cursor:pointer;display:flex;align-items:center;gap:6px;padding:4px 0;font-family:inherit}
.csm-sidebar-foot button:hover{color:var(--text2)}
.csm-sidebar-foot kbd{background:var(--bg);padding:1px 5px;border-radius:3px;font-size:10px;border:1px solid var(--border);margin-left:auto}

.csm-main{flex:1;overflow-y:auto;padding:24px 32px;max-height:100vh}

/* View header */
.csm-view-head{margin-bottom:20px;display:flex;justify-content:space-between;align-items:flex-start}
.csm-view-head h1{font-size:20px;font-weight:700;color:var(--text)}
.csm-view-head p{font-size:13px;color:var(--text3);margin-top:2px}
.csm-head-actions{display:flex;gap:8px}

/* Metric cards */
.csm-metrics{display:flex;gap:10px;margin-bottom:20px;flex-wrap:wrap}
.csm-metric{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:14px 16px;flex:1;min-width:130px;cursor:pointer;transition:.15s;box-shadow:var(--shadow)}
.csm-metric:hover{border-color:var(--blue);box-shadow:0 2px 8px rgba(37,99,235,.08)}
.csm-metric-label{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:.5px;margin-bottom:2px}
.csm-metric-val{font-size:26px;font-weight:700;color:var(--text)}
.csm-metric-sub{font-size:11px;color:var(--text3);margin-top:1px}
.csm-metric.alert .csm-metric-val{color:var(--red)}

/* Tables */
.csm-table-wrap{border:1px solid var(--border);border-radius:var(--radius);overflow-x:auto;background:var(--card);box-shadow:var(--shadow);margin-bottom:20px}
table{width:100%;border-collapse:collapse}
thead th{background:var(--bg);padding:10px 12px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.4px;color:var(--text3);border-bottom:1px solid var(--border);position:sticky;top:0;white-space:nowrap;font-weight:600;cursor:default}
th.sortable{cursor:pointer}
th.sortable:hover{color:var(--text)}
tbody td{padding:10px 12px;border-bottom:1px solid var(--border);white-space:nowrap;font-size:13px}
tbody tr:last-child td{border-bottom:none}
.csm-row{cursor:pointer;transition:.1s}
.csm-row:hover{background:var(--blue-bg)}
.csm-acct-name{font-weight:600;color:var(--text)}

/* Badges */
.csm-badge{display:inline-block;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:500}
.csm-badge.tier{background:var(--blue-bg);color:var(--blue)}
.csm-badge.stage{background:var(--purple-bg);color:var(--purple)}

/* Health */
.csm-health{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600}
.csm-health-dot{width:8px;height:8px;border-radius:50%}
.csm-health.g{color:var(--green)}.csm-health.g .csm-health-dot{background:var(--green)}
.csm-health.y{color:var(--amber)}.csm-health.y .csm-health-dot{background:var(--amber)}
.csm-health.r{color:var(--red)}.csm-health.r .csm-health-dot{background:var(--red)}

/* Signals */
.csm-sig{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:12px;font-size:10px;font-weight:500;margin:1px 2px}
.csm-sig.high{background:var(--red-bg);color:var(--red)}
.csm-sig.medium{background:var(--amber-bg);color:var(--amber)}
.csm-sig.low{background:var(--green-bg);color:var(--green)}

.csm-source{font-size:10px;padding:1px 6px;border-radius:6px;background:var(--bg);color:var(--text3);border:1px solid var(--border);margin:1px 2px;display:inline-block}

/* Filters */
.csm-filters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;align-items:center}
.csm-filters label{font-size:11px;color:var(--text3);margin-right:2px}
.csm-fbtn{padding:5px 12px;border-radius:16px;border:1px solid var(--border);background:var(--card);color:var(--text2);font-size:11px;cursor:pointer;display:flex;align-items:center;gap:4px;transition:.15s;font-family:inherit;font-weight:500}
.csm-fbtn:hover{border-color:var(--border2);background:var(--bg)}
.csm-fbtn.active{background:var(--blue-bg);border-color:var(--blue);color:var(--blue)}
.csm-fbtn.active.high{background:var(--red-bg);border-color:var(--red);color:var(--red)}
.csm-fbtn.active.medium{background:var(--amber-bg);border-color:var(--amber);color:var(--amber)}
.csm-fcount{background:var(--bg);padding:0 5px;border-radius:8px;font-size:10px}

/* Section */
.csm-section{margin-bottom:24px}
.csm-section h2{font-size:15px;font-weight:600;color:var(--text);margin-bottom:10px;display:flex;align-items:center;gap:6px}

/* Pipeline */
.csm-pipeline{display:flex;gap:10px;margin-bottom:20px}
.csm-pipe-stage{flex:1;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:14px;cursor:pointer;transition:.15s;box-shadow:var(--shadow)}
.csm-pipe-stage:hover,.csm-pipe-stage.active{border-color:var(--blue)}
.csm-pipe-label{font-size:12px;font-weight:600;color:var(--text);margin-bottom:2px}
.csm-pipe-count{font-size:22px;font-weight:700;color:var(--text)}
.csm-pipe-dots{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.csm-pipe-dot{width:10px;height:10px;border-radius:50%;cursor:pointer;transition:transform .15s}
.csm-pipe-dot:hover{transform:scale(1.6)}

/* Feature bars */
.csm-feat-row{display:flex;align-items:center;gap:8px;margin-bottom:5px}
.csm-feat-label{width:85px;font-size:11px;color:var(--text3);text-transform:capitalize}
.csm-feat-track{flex:1;height:7px;background:var(--bg);border-radius:4px;overflow:hidden}
.csm-feat-fill{height:100%;border-radius:4px;transition:width .3s}
.csm-feat-pct{font-size:11px;color:var(--text3);width:32px;text-align:right}

/* Buttons */
.csm-btn{display:flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--text2);font-size:12px;cursor:pointer;transition:.15s;font-family:inherit;font-weight:500;box-shadow:var(--shadow)}
.csm-btn:hover{border-color:var(--blue);color:var(--blue)}
.csm-btn-icon{background:none;border:none;color:var(--text3);cursor:pointer;padding:4px;border-radius:6px;display:flex;align-items:center}
.csm-btn-icon:hover{color:var(--text);background:var(--bg)}

/* Text */
.txt-red{color:var(--red)}.txt-green{color:var(--green)}.txt-amber{color:var(--amber)}.fw600{font-weight:600}

/* Empty */
.csm-empty{color:var(--text3);font-size:13px;padding:32px;text-align:center}

/* Detail panel */
.csm-overlay{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:100;display:flex;justify-content:flex-end}
.csm-detail{width:740px;max-width:92vw;background:var(--card);border-left:1px solid var(--border);overflow-y:auto;padding:24px;animation:csm-slide .2s ease-out}
@keyframes csm-slide{from{transform:translateX(100%)}to{transform:translateX(0)}}
.csm-detail-head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px}
.csm-detail-head h2{font-size:18px;font-weight:700}
.csm-detail-meta{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.csm-detail-actions{display:flex;gap:6px}
.csm-detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.csm-detail-section{background:var(--bg);border:1px solid var(--border);border-radius:var(--radius);padding:14px}
.csm-detail-section.full{grid-column:1/-1}
.csm-detail-section h3{font-size:12px;font-weight:600;color:var(--text);margin-bottom:10px;text-transform:uppercase;letter-spacing:.4px;display:flex;align-items:center;gap:6px}
.csm-detail-row{display:flex;justify-content:space-between;align-items:center;padding:5px 0;border-bottom:1px solid var(--border);font-size:12px}
.csm-detail-row:last-child{border-bottom:none}
.csm-detail-label{color:var(--text3)}

/* Milestone items */
.csm-ms{display:flex;align-items:center;gap:6px;padding:4px 0;font-size:12px}
.csm-ms.done{color:var(--green)}
.csm-ms.overdue{color:var(--red)}
.csm-ms.pending{color:var(--text3)}

/* Interaction items */
.csm-interaction{display:flex;align-items:flex-start;gap:8px;padding:6px 0;border-bottom:1px solid var(--border);font-size:12px}
.csm-interaction:last-child{border-bottom:none}
.csm-int-type{font-weight:500;white-space:nowrap;min-width:60px}
.csm-int-date{color:var(--text3);white-space:nowrap;min-width:80px}
.csm-int-note{color:var(--text2);flex:1}

/* Rec items */
.csm-rec{display:flex;align-items:flex-start;gap:8px;padding:8px;border-radius:8px;background:var(--card);margin-bottom:6px;border:1px solid var(--border)}
.csm-rec-dot{width:8px;height:8px;border-radius:50%;margin-top:4px;flex-shrink:0}
.csm-rec-dot.critical{background:var(--red)}.csm-rec-dot.high{background:var(--amber)}.csm-rec-dot.medium{background:var(--blue)}.csm-rec-dot.low{background:var(--green)}
.csm-rec-text{font-weight:500;color:var(--text);font-size:12px}
.csm-rec-priority{font-size:10px;text-transform:uppercase;font-weight:600;margin-top:2px}
.csm-rec-priority.critical{color:var(--red)}.csm-rec-priority.high{color:var(--amber)}.csm-rec-priority.medium{color:var(--blue)}.csm-rec-priority.low{color:var(--green)}

/* Ticket items */
.csm-ticket{display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px solid var(--border);font-size:12px}
.csm-ticket:last-child{border-bottom:none}
.csm-sev{font-size:10px;padding:2px 6px;border-radius:6px;font-weight:600;text-transform:uppercase}
.csm-sev.urgent,.csm-sev.high{background:var(--red-bg);color:var(--red)}
.csm-sev.medium{background:var(--amber-bg);color:var(--amber)}
.csm-sev.low{background:var(--green-bg);color:var(--green)}

/* Action cards (Actions view) */
.csm-action-card{display:flex;align-items:stretch;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);overflow:hidden;margin-bottom:6px;box-shadow:var(--shadow);transition:.15s}
.csm-action-card:hover{border-color:var(--border2)}
.csm-action-stripe{width:4px;flex-shrink:0}
.csm-action-stripe.critical{background:var(--red)}.csm-action-stripe.high{background:var(--amber)}.csm-action-stripe.medium{background:var(--blue)}.csm-action-stripe.low{background:var(--green)}
.csm-action-body{flex:1;padding:12px 16px;cursor:pointer}
.csm-action-top{display:flex;align-items:center;gap:8px;margin-bottom:4px;flex-wrap:wrap}
.csm-action-text{font-weight:500;font-size:13px;color:var(--text)}
.csm-action-reason{font-size:11px;color:var(--text3);margin-top:2px}
.csm-dismiss{background:none;border:none;border-left:1px solid var(--border);padding:0 14px;color:var(--text3);cursor:pointer;transition:.15s;display:flex;align-items:center}
.csm-dismiss:hover{background:var(--green-bg);color:var(--green)}

/* CS action badges */
.csm-cs-badge{font-size:10px;padding:2px 8px;border-radius:8px;font-weight:600}
.csm-cs-badge.cs{background:var(--red-bg);color:var(--red)}
.csm-cs-badge.support{background:var(--blue-bg);color:var(--blue)}

/* Theme cards */
.csm-themes{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px;margin-bottom:20px}
.csm-theme{background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:12px;box-shadow:var(--shadow)}
.csm-theme-count{font-size:18px;font-weight:700;color:var(--text)}
.csm-theme-subject{font-size:12px;color:var(--text2);margin-top:2px}
.csm-theme-accts{font-size:11px;color:var(--text3);margin-top:4px}

/* Sentiment */
.csm-sentiment{font-size:12px;color:var(--text2);line-height:1.5;background:var(--bg);padding:10px 12px;border-radius:8px;border:1px solid var(--border);margin-top:8px}

/* Search modal */
.csm-modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.3);z-index:200;display:flex;justify-content:center;padding-top:14vh}
.csm-search-modal{width:520px;max-height:60vh;background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;animation:csm-fade .12s;display:flex;flex-direction:column;box-shadow:0 20px 60px rgba(0,0,0,.15)}
@keyframes csm-fade{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}
.csm-search-input{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border)}
.csm-search-input input{flex:1;background:none;border:none;color:var(--text);font-size:14px;outline:none;font-family:inherit}
.csm-search-input input::placeholder{color:var(--text3)}
.csm-search-results{overflow-y:auto;padding:4px}
.csm-search-result{display:flex;justify-content:space-between;align-items:center;width:100%;padding:10px 12px;background:none;border:none;border-radius:8px;color:var(--text);font-size:13px;cursor:pointer;text-align:left;font-family:inherit}
.csm-search-result.focused,.csm-search-result:hover{background:var(--blue-bg)}
.csm-sr-name{font-weight:600}
.csm-sr-meta{display:flex;gap:6px;align-items:center;font-size:11px;color:var(--text3)}

/* Shortcuts */
.csm-shortcuts{width:340px;background:var(--card);border:1px solid var(--border);border-radius:14px;overflow:hidden;animation:csm-fade .12s;box-shadow:0 20px 60px rgba(0,0,0,.15)}
.csm-shortcuts-head{display:flex;justify-content:space-between;align-items:center;padding:16px;border-bottom:1px solid var(--border)}
.csm-shortcuts-head h3{font-size:15px;font-weight:600}
.csm-shortcut-row{display:flex;justify-content:space-between;align-items:center;padding:8px 16px;border-bottom:1px solid var(--border)}
.csm-shortcut-row:last-child{border-bottom:none}
.csm-shortcut-row kbd{background:var(--bg);padding:3px 8px;border-radius:4px;font-size:12px;color:var(--text3);border:1px solid var(--border);min-width:28px;text-align:center}

/* Inline progress */
.csm-prog{display:flex;align-items:center;gap:6px}
.csm-prog-track{width:60px;height:5px;background:var(--bg);border-radius:3px;overflow:hidden}
.csm-prog-fill{height:100%;background:var(--green);border-radius:3px}

/* Toast */
.csm-toast{position:fixed;top:16px;right:16px;background:var(--card);border:1px solid var(--border);border-radius:var(--radius);padding:10px 16px;font-size:13px;color:var(--text);z-index:300;box-shadow:0 8px 30px rgba(0,0,0,.12);animation:csm-fade .2s;display:flex;align-items:center;gap:8px}
`;

/* ────────────────────────────────────────────────────────────────
   COMPONENTS
   ──────────────────────────────────────────────────────────────── */

function Health({ score }) {
  const cls = score >= 70 ? "g" : score >= 50 ? "y" : "r";
  const label = score >= 70 ? "Healthy" : score >= 50 ? "Monitor" : "At Risk";
  return <span className={`csm-health ${cls}`}><span className="csm-health-dot" /> {score} — {label}</span>;
}

function Signal({ s }) {
  return <span className={`csm-sig ${s.severity}`}>{s.text}</span>;
}

function Toast({ message, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return <div className="csm-toast">✓ {message}</div>;
}

function copyText(text, setToast) {
  navigator.clipboard.writeText(text).then(() => setToast("Copied to clipboard"));
}

function emailSummary(subject, body, setToast) {
  window.open(`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  setToast("Email draft opened");
}

function accountSummaryText(a) {
  return `${a.name} (${a.tier} | ${a.industry})
Health: ${a.healthScore}/100 | Stage: ${a.stage} (Day ${a.daysInStage})
Champion: ${a.champion}
Active Users: ${a.activeUsers}/${a.licensedUsers} (${Math.round(a.activeUsers/a.licensedUsers*100)}%)
Usage Trend (30d): ${a.usage.trend30d > 0 ? "+" : ""}${a.usage.trend30d}%
Signals: ${a.signals.length > 0 ? a.signals.map(s=>s.text).join("; ") : "None"}
Open Tickets: ${(a.tickets||[]).length}
Sentiment: ${a.sentiment}
Recommended Actions:
${(a.recommendedActions||[]).map(r=>`  [${r.priority.toUpperCase()}] ${r.action}`).join("\n")}`;
}

/* ── Account Detail Panel ──────────────────────────────────────── */
function AccountDetail({ account: a, onClose, setToast }) {
  if (!a) return null;
  const activation = Math.round(a.activeUsers / a.licensedUsers * 100);
  const allMs = MILESTONES[a.stage] || [];
  return (
    <div className="csm-overlay" onClick={onClose}>
      <div className="csm-detail" onClick={e => e.stopPropagation()}>
        <div className="csm-detail-head">
          <div>
            <h2>{a.name}</h2>
            <div className="csm-detail-meta">
              <span className="csm-badge tier">{a.tier}</span>
              <span className="csm-badge stage">{a.stage}</span>
              <span className="csm-badge">{a.touchModel}-Touch</span>
              <span className="csm-badge">${(a.arr/1000).toFixed(0)}K ARR</span>
            </div>
          </div>
          <div className="csm-detail-actions">
            <button className="csm-btn-icon" title="Copy summary" onClick={() => copyText(accountSummaryText(a), setToast)}>📋</button>
            <button className="csm-btn-icon" title="Email summary" onClick={() => emailSummary(`[OpenAsset CS] ${a.name} — Health ${a.healthScore}`, accountSummaryText(a), setToast)}>✉️</button>
            <button className="csm-btn-icon" onClick={onClose}>✕</button>
          </div>
        </div>

        <div className="csm-detail-grid">
          {/* Health & Lifecycle */}
          <div className="csm-detail-section">
            <h3>Health & Lifecycle</h3>
            <div className="csm-detail-row"><span className="csm-detail-label">Health Score</span><Health score={a.healthScore} /></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Stage</span><span className="csm-badge stage">{a.stage}</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Days in Stage</span><span className={a.daysInStage > (STAGE_EXPECTED_DAYS[a.stage]||999) ? "txt-red fw600" : ""}>{a.daysInStage}d / {STAGE_EXPECTED_DAYS[a.stage] === 999 ? "∞" : STAGE_EXPECTED_DAYS[a.stage] + "d"} expected</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Champion</span><span>{a.champion}</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Touch Model</span><span>{a.touchModel}</span></div>
          </div>

          {/* Risk Signals */}
          <div className="csm-detail-section">
            <h3>🚨 Risk Signals</h3>
            {a.signals.length === 0 ? <div style={{color:"var(--text3)",fontSize:12}}>No active risk signals</div> :
              a.signals.map((s,i) => <div key={i} style={{marginBottom:4}}><Signal s={s} /> <span className="csm-source">{s.source}</span></div>)}
          </div>

          {/* Usage & Adoption */}
          <div className="csm-detail-section">
            <h3>📊 Usage & Adoption</h3>
            <div className="csm-detail-row"><span className="csm-detail-label">Active Users</span><span>{a.activeUsers} / {a.licensedUsers} ({activation}%)</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">DAU</span><span>{a.usage.dau}</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Weekly Uploads</span><span>{a.usage.weeklyUploads}</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">Weekly Searches</span><span>{a.usage.searches}</span></div>
            <div className="csm-detail-row"><span className="csm-detail-label">30d Trend</span><span className={a.usage.trend30d < 0 ? "txt-red" : "txt-green"}>{a.usage.trend30d > 0 ? "+" : ""}{a.usage.trend30d}%</span></div>
            <div style={{marginTop:8}}>
              {Object.entries(a.featureAdoption).map(([f,v]) => (
                <div key={f} className="csm-feat-row">
                  <span className="csm-feat-label">{f}</span>
                  <div className="csm-feat-track"><div className="csm-feat-fill" style={{width:`${v}%`,background:v>60?"var(--green)":v>30?"var(--amber)":"var(--red)"}} /></div>
                  <span className="csm-feat-pct">{v}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Support */}
          <div className="csm-detail-section">
            <h3>🎫 Support ({(a.tickets||[]).length} tickets)</h3>
            {(a.tickets||[]).length === 0 ? <div style={{color:"var(--text3)",fontSize:12}}>No open tickets</div> :
              (a.tickets||[]).map((t,i) => (
                <div key={i} className="csm-ticket">
                  <span className={`csm-sev ${t.severity}`}>{t.severity}</span>
                  <span style={{flex:1}}>{t.subject}</span>
                  <span style={{color:"var(--text3)"}}>{t.created}</span>
                </div>
              ))}
          </div>

          {/* Milestones */}
          <div className="csm-detail-section">
            <h3>📍 Milestones</h3>
            {(a.milestones.completed||[]).map((m,i) => <div key={`c${i}`} className="csm-ms done">✅ {m}</div>)}
            {(a.milestones.overdue||[]).map((m,i) => <div key={`o${i}`} className="csm-ms overdue">⚠️ {m} — <strong>Overdue</strong></div>)}
            {(a.milestones.upcoming||[]).map((m,i) => <div key={`u${i}`} className="csm-ms pending">⏳ {m}</div>)}
          </div>

          {/* Recent Interactions */}
          <div className="csm-detail-section">
            <h3>💬 Recent Interactions</h3>
            {(a.recentInteractions||[]).map((r,i) => (
              <div key={i} className="csm-interaction">
                <span className="csm-int-type">{r.type}</span>
                <span className="csm-int-date">{r.date}</span>
                <span className="csm-int-note">{r.note}</span>
              </div>
            ))}
          </div>

          {/* Sentiment */}
          <div className="csm-detail-section full">
            <h3>🎯 Sentiment & Context</h3>
            <div className="csm-sentiment">{a.sentiment}</div>
          </div>

          {/* Recommended Actions */}
          <div className="csm-detail-section full">
            <h3>💡 Recommended Actions</h3>
            {(a.recommendedActions||[]).map((r,i) => (
              <div key={i} className="csm-rec">
                <span className={`csm-rec-dot ${r.priority}`} />
                <div>
                  <div className="csm-rec-text">{r.action}</div>
                  <div className={`csm-rec-priority ${r.priority}`}>{r.priority}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Search Modal ──────────────────────────────────────────────── */
function SearchModal({ onSelect, onClose }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const ref = useRef();
  useEffect(() => { ref.current?.focus(); }, []);
  const filtered = ACCOUNTS.filter(a =>
    a.name.toLowerCase().includes(q.toLowerCase()) || a.tier.toLowerCase().includes(q.toLowerCase()) || a.stage.toLowerCase().includes(q.toLowerCase()) || a.industry.toLowerCase().includes(q.toLowerCase())
  ).slice(0, 12);
  const handleKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx(i => Math.min(i+1, filtered.length-1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIdx(i => Math.max(i-1, 0)); }
    if (e.key === "Enter" && filtered[idx]) onSelect(filtered[idx]);
    if (e.key === "Escape") onClose();
  };
  return (
    <div className="csm-modal-overlay" onClick={onClose}>
      <div className="csm-search-modal" onClick={e=>e.stopPropagation()}>
        <div className="csm-search-input">
          🔍 <input ref={ref} value={q} onChange={e=>{setQ(e.target.value);setIdx(0)}} onKeyDown={handleKey} placeholder="Search by name, tier, stage, industry..." />
          <button className="csm-btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="csm-search-results">
          {filtered.map((a,i) => (
            <button key={a.id} className={`csm-search-result ${i===idx?"focused":""}`} onClick={()=>onSelect(a)} onMouseEnter={()=>setIdx(i)}>
              <span className="csm-sr-name">{a.name}</span>
              <span className="csm-sr-meta"><span>{a.tier}</span> <span className="csm-badge stage">{a.stage}</span> <Health score={a.healthScore} /></span>
            </button>
          ))}
          {filtered.length === 0 && <div className="csm-empty">No accounts match "{q}"</div>}
        </div>
      </div>
    </div>
  );
}

/* ── Shortcuts Modal ───────────────────────────────────────────── */
function ShortcutsModal({ onClose }) {
  const shortcuts = [{ key: "/", desc: "Search accounts" }, { key: "1–7", desc: "Switch views" }, { key: "Esc", desc: "Close panels" }, { key: "?", desc: "Show shortcuts" }];
  return (
    <div className="csm-modal-overlay" onClick={onClose}>
      <div className="csm-shortcuts" onClick={e=>e.stopPropagation()}>
        <div className="csm-shortcuts-head"><h3>Keyboard Shortcuts</h3><button className="csm-btn-icon" onClick={onClose}>✕</button></div>
        {shortcuts.map(s => <div key={s.key} className="csm-shortcut-row"><span>{s.desc}</span><kbd>{s.key}</kbd></div>)}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   VIEWS
   ──────────────────────────────────────────────────────────────── */

/* ── 1. Priority View ──────────────────────────────────────────── */
function PriorityView({ onSelect, goTo }) {
  const atRisk = getAtRisk();
  const stalled = getStalled();
  const criticalActions = getAllActions().filter(r => r.priority === "critical");
  return (
    <div>
      <div className="csm-view-head"><div><h1>☀️ Start of Day</h1><p>Accounts needing your attention now — {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p></div></div>
      <div className="csm-metrics">
        <div className="csm-metric" onClick={()=>goTo("accounts")}><div className="csm-metric-label">Your Book</div><div className="csm-metric-val">{ACCOUNTS.length}</div><div className="csm-metric-sub">accounts managed</div></div>
        <div className="csm-metric alert" onClick={()=>goTo("risk")}><div className="csm-metric-label">At Risk</div><div className="csm-metric-val">{atRisk.length}</div><div className="csm-metric-sub">need attention today</div></div>
        <div className="csm-metric" onClick={()=>goTo("lifecycle")}><div className="csm-metric-label">Stalled</div><div className="csm-metric-val">{stalled.length}</div><div className="csm-metric-sub">over expected timeline</div></div>
        <div className="csm-metric" onClick={()=>goTo("support")}><div className="csm-metric-label">Open Tickets</div><div className="csm-metric-val">{getAllTickets().length}</div><div className="csm-metric-sub">across book</div></div>
        <div className="csm-metric" onClick={()=>goTo("actions")}><div className="csm-metric-label">Critical Actions</div><div className="csm-metric-val">{criticalActions.length}</div><div className="csm-metric-sub">act today</div></div>
      </div>

      <div className="csm-section">
        <h2>🚨 Accounts at Risk ({atRisk.length})</h2>
        <div className="csm-table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Tier</th><th>Health</th><th>Stage</th><th>Risk Signals</th><th>Touch</th></tr></thead>
            <tbody>
              {atRisk.map(a => (
                <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                  <td className="csm-acct-name">{a.name}</td>
                  <td><span className="csm-badge tier">{a.tier}</span></td>
                  <td><Health score={a.healthScore} /></td>
                  <td><span className="csm-badge stage">{a.stage}</span></td>
                  <td>{a.signals.filter(s=>s.severity==="high").slice(0,3).map((s,i)=><Signal key={i} s={s} />)}</td>
                  <td>{a.touchModel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {criticalActions.length > 0 && (
        <div className="csm-section">
          <h2>⚡ Critical Actions for Today ({criticalActions.length})</h2>
          {criticalActions.slice(0, 8).map((r, i) => (
            <div key={i} className="csm-action-card" onClick={()=>onSelect(r.account)}>
              <div className="csm-action-stripe critical" />
              <div className="csm-action-body">
                <div className="csm-action-top">
                  <span className="csm-acct-name">{r.account.name}</span>
                  <Health score={r.account.healthScore} />
                  <span className="csm-badge tier">{r.account.tier}</span>
                </div>
                <div className="csm-action-text">{r.action}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── 2. Risk Signals View ──────────────────────────────────────── */
function RiskView({ onSelect }) {
  const [typeF, setTypeF] = useState("all");
  const [sevF, setSevF] = useState("all");
  const allSigs = getAllSignals();
  const typeCounts = {};
  allSigs.forEach(s => { typeCounts[s.type] = (typeCounts[s.type]||0)+1; });

  const riskyAccounts = ACCOUNTS
    .filter(a => a.signals.some(s => s.severity !== "low"))
    .filter(a => typeF === "all" || a.signals.some(s => s.type === typeF))
    .filter(a => sevF === "all" || a.signals.some(s => s.severity === sevF))
    .sort((a,b) => a.healthScore - b.healthScore);

  const types = Object.keys(SIG).filter(k => typeCounts[k]);

  return (
    <div>
      <div className="csm-view-head"><div><h1>🚨 Risk Signals</h1><p>Who is at risk across your book — filtered by signal type and severity</p></div></div>
      <div className="csm-filters">
        <button className={`csm-fbtn ${typeF==="all"?"active":""}`} onClick={()=>setTypeF("all")}>All Types</button>
        {types.map(t => <button key={t} className={`csm-fbtn ${typeF===t?"active":""}`} onClick={()=>setTypeF(t)}>{SIG[t].icon} {SIG[t].label} <span className="csm-fcount">{typeCounts[t]}</span></button>)}
      </div>
      <div className="csm-filters">
        <label>Severity:</label>
        {["all","high","medium"].map(s => <button key={s} className={`csm-fbtn ${sevF===s?"active":""} ${s}`} onClick={()=>setSevF(s)}>{s==="all"?"All":s.charAt(0).toUpperCase()+s.slice(1)}</button>)}
      </div>
      <div className="csm-table-wrap">
        <table>
          <thead><tr><th>Account</th><th>Tier</th><th>Health</th><th>Stage</th><th>Signals</th><th>Source</th></tr></thead>
          <tbody>
            {riskyAccounts.map(a => (
              <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                <td className="csm-acct-name">{a.name}</td>
                <td><span className="csm-badge tier">{a.tier}</span></td>
                <td><Health score={a.healthScore} /></td>
                <td><span className="csm-badge stage">{a.stage}</span></td>
                <td>{a.signals.filter(s=>s.severity!=="low").filter(s=>typeF==="all"||s.type===typeF).filter(s=>sevF==="all"||s.severity===sevF).map((s,i)=><Signal key={i} s={s} />)}</td>
                <td>{[...new Set(a.signals.filter(s=>s.severity!=="low").map(s=>s.source))].map((src,i)=><span key={i} className="csm-source">{src}</span>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {riskyAccounts.length === 0 && <div className="csm-empty">No accounts match the selected filters</div>}
    </div>
  );
}

/* ── 3. Account View ───────────────────────────────────────────── */
function AccountsView({ onSelect, setToast }) {
  const [sort, setSort] = useState("healthScore");
  const [dir, setDir] = useState("asc");
  const [tierF, setTierF] = useState("all");
  const [stageF, setStageF] = useState("all");

  const toggle = (col) => { if (sort===col) setDir(d=>d==="asc"?"desc":"asc"); else { setSort(col); setDir("asc"); } };

  const filtered = ACCOUNTS
    .filter(a => tierF==="all" || a.tier===tierF)
    .filter(a => stageF==="all" || a.stage===stageF)
    .sort((a,b) => {
      const av = sort==="activation" ? a.activeUsers/a.licensedUsers : a[sort];
      const bv = sort==="activation" ? b.activeUsers/b.licensedUsers : b[sort];
      const cmp = typeof av==="string" ? av.localeCompare(bv) : av-bv;
      return dir==="asc" ? cmp : -cmp;
    });

  const SH = ({ col, children }) => <th className="sortable" onClick={()=>toggle(col)}>{children} {sort===col?(dir==="asc"?"↑":"↓"):""}</th>;

  return (
    <div>
      <div className="csm-view-head">
        <div><h1>👥 Account View</h1><p>CS-focused view across your book ({filtered.length} accounts)</p></div>
        <div className="csm-head-actions">
          <button className="csm-btn" onClick={() => { const txt = filtered.map(a=>`${a.name}\t${a.tier}\t${a.healthScore}\t${a.stage}\t${Math.round(a.activeUsers/a.licensedUsers*100)}%\t${a.usage.trend30d}%`).join("\n"); copyText(`Name\tTier\tHealth\tStage\tActivation\tTrend\n${txt}`, setToast); }}>📋 Copy All</button>
        </div>
      </div>
      <div className="csm-filters">
        <label>Tier:</label>
        {["all","Enterprise","Mid-Market","SMB"].map(t=><button key={t} className={`csm-fbtn ${tierF===t?"active":""}`} onClick={()=>setTierF(t)}>{t==="all"?"All":t}</button>)}
        <span style={{width:12}} />
        <label>Stage:</label>
        {["all",...STAGES].map(s=><button key={s} className={`csm-fbtn ${stageF===s?"active":""}`} onClick={()=>setStageF(s)}>{s==="all"?"All":s}</button>)}
      </div>
      <div className="csm-table-wrap">
        <table>
          <thead><tr>
            <SH col="name">Account</SH><SH col="tier">Tier</SH><SH col="healthScore">Health</SH><SH col="stage">Stage</SH>
            <SH col="activation">Activation</SH><th>Usage Trend</th><th>Tickets</th><th>Touch</th>
          </tr></thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                <td className="csm-acct-name">{a.name}</td>
                <td><span className="csm-badge tier">{a.tier}</span></td>
                <td><Health score={a.healthScore} /></td>
                <td><span className="csm-badge stage">{a.stage}</span></td>
                <td>{a.activeUsers}/{a.licensedUsers} ({Math.round(a.activeUsers/a.licensedUsers*100)}%)</td>
                <td className={a.usage.trend30d < 0 ? "txt-red" : "txt-green"}>{a.usage.trend30d>0?"+":""}{a.usage.trend30d}%</td>
                <td className={(a.tickets||[]).length>2?"txt-red":""}>{(a.tickets||[]).length}</td>
                <td>{a.touchModel}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ── 4. Lifecycle View ─────────────────────────────────────────── */
function LifecycleView({ onSelect }) {
  const [activeStage, setActiveStage] = useState("all");
  const stageCounts = {}; STAGES.forEach(s => { stageCounts[s] = getByStage(s).length; });
  const stalled = getStalled();
  const overdue = ACCOUNTS.flatMap(a => (a.milestones.overdue||[]).map(m => ({ milestone: m, account: a })));
  const filtered = activeStage === "all" ? ACCOUNTS : getByStage(activeStage);

  return (
    <div>
      <div className="csm-view-head"><div><h1>📍 Lifecycle Tracking</h1><p>Onboarding → Adoption → Growth — track every account's journey</p></div></div>

      <div className="csm-pipeline">
        {STAGES.map(s => (
          <div key={s} className={`csm-pipe-stage ${activeStage===s?"active":""}`} onClick={()=>setActiveStage(activeStage===s?"all":s)}>
            <div className="csm-pipe-label">{s}</div>
            <div className="csm-pipe-count">{stageCounts[s]}</div>
            <div className="csm-pipe-dots">
              {getByStage(s).map(a => (
                <div key={a.id} className="csm-pipe-dot" title={`${a.name} — ${a.daysInStage}d`}
                  style={{background: a.daysInStage > (STAGE_EXPECTED_DAYS[s]||999) ? "var(--red)" : a.healthScore >= 70 ? "var(--green)" : "var(--amber)"}}
                  onClick={e=>{e.stopPropagation();onSelect(a)}} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {overdue.length > 0 && (
        <div className="csm-section">
          <h2>⚠️ Overdue Milestones ({overdue.length})</h2>
          <div className="csm-table-wrap">
            <table>
              <thead><tr><th>Account</th><th>Milestone</th><th>Stage</th><th>Days in Stage</th></tr></thead>
              <tbody>
                {overdue.map((o,i) => (
                  <tr key={i} className="csm-row" onClick={()=>onSelect(o.account)}>
                    <td className="csm-acct-name">{o.account.name}</td>
                    <td>{o.milestone}</td>
                    <td><span className="csm-badge stage">{o.account.stage}</span></td>
                    <td className="txt-red fw600">{o.account.daysInStage}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="csm-section">
        <h2>{activeStage === "all" ? "All Accounts" : activeStage} ({filtered.length})</h2>
        <div className="csm-table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Health</th><th>Days in Stage</th><th>Expected</th><th>Status</th><th>Milestones</th></tr></thead>
            <tbody>
              {filtered.sort((a,b) => (b.daysInStage/(STAGE_EXPECTED_DAYS[b.stage]||999)) - (a.daysInStage/(STAGE_EXPECTED_DAYS[a.stage]||999))).map(a => {
                const done = (a.milestones.completed||[]).length;
                const total = done + (a.milestones.overdue||[]).length + (a.milestones.upcoming||[]).length;
                const over = a.daysInStage > (STAGE_EXPECTED_DAYS[a.stage]||999);
                return (
                  <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                    <td className="csm-acct-name">{a.name}</td>
                    <td><Health score={a.healthScore} /></td>
                    <td className={over?"txt-red fw600":""}>{a.daysInStage}d</td>
                    <td>{STAGE_EXPECTED_DAYS[a.stage]===999?"—":STAGE_EXPECTED_DAYS[a.stage]+"d"}</td>
                    <td>{over ? <span className="csm-sig high">Stalled</span> : <span className="csm-sig low">On Track</span>}</td>
                    <td><div className="csm-prog"><div className="csm-prog-track"><div className="csm-prog-fill" style={{width:`${total?done/total*100:0}%`}} /></div><span style={{fontSize:11,color:"var(--text3)"}}>{done}/{total}</span></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── 5. Support View ───────────────────────────────────────────── */
function SupportView({ onSelect }) {
  const [sevF, setSevF] = useState("all");
  const allTickets = getAllTickets();
  const open = allTickets.filter(t => t.status==="open" || t.status==="pending");
  const urgent = open.filter(t => t.severity==="urgent" || t.severity==="high");

  const themes = {};
  allTickets.forEach(t => { if (!themes[t.subject]) themes[t.subject] = {subject:t.subject,count:0,accounts:new Set()}; themes[t.subject].count++; themes[t.subject].accounts.add(t.account.name); });
  const topThemes = Object.values(themes).sort((a,b)=>b.count-a.count).slice(0,6);

  const acctWithTickets = ACCOUNTS.filter(a=>(a.tickets||[]).length>0).sort((a,b)=>(b.tickets||[]).length-(a.tickets||[]).length);
  const filtered = sevF==="all" ? open : open.filter(t=>t.severity===sevF);

  return (
    <div>
      <div className="csm-view-head"><div><h1>🎫 Support Visibility</h1><p>Open tickets, themes & whether CS should act vs route to support</p></div></div>

      <div className="csm-metrics">
        <div className="csm-metric"><div className="csm-metric-label">Open Tickets</div><div className="csm-metric-val">{open.length}</div></div>
        <div className="csm-metric alert"><div className="csm-metric-label">Urgent / High</div><div className="csm-metric-val">{urgent.length}</div></div>
        <div className="csm-metric"><div className="csm-metric-label">Accts w/ Tickets</div><div className="csm-metric-val">{acctWithTickets.length}</div></div>
      </div>

      {topThemes.length > 0 && (
        <div className="csm-section">
          <h2>Recurring Themes</h2>
          <div className="csm-themes">
            {topThemes.map((t,i) => <div key={i} className="csm-theme"><div className="csm-theme-count">{t.count}×</div><div className="csm-theme-subject">{t.subject}</div><div className="csm-theme-accts">{t.accounts.size} account{t.accounts.size>1?"s":""}</div></div>)}
          </div>
        </div>
      )}

      <div className="csm-section">
        <h2>CS Action vs Route to Support</h2>
        <div className="csm-table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Health</th><th>Tickets</th><th>Severity Mix</th><th>Recommendation</th></tr></thead>
            <tbody>
              {acctWithTickets.map(a => {
                const high = (a.tickets||[]).filter(t=>t.severity==="urgent"||t.severity==="high").length;
                const csAct = high >= 2 || (a.tickets||[]).length > 3 || a.healthScore < 50;
                return (
                  <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                    <td className="csm-acct-name">{a.name}</td>
                    <td><Health score={a.healthScore} /></td>
                    <td>{(a.tickets||[]).length}</td>
                    <td>
                      {(a.tickets||[]).some(t=>t.severity==="high") && <span className="csm-sev high">high</span>}
                      {(a.tickets||[]).some(t=>t.severity==="medium") && <span className="csm-sev medium" style={{marginLeft:2}}>med</span>}
                      {(a.tickets||[]).some(t=>t.severity==="low") && <span className="csm-sev low" style={{marginLeft:2}}>low</span>}
                    </td>
                    <td><span className={`csm-cs-badge ${csAct?"cs":"support"}`}>{csAct?"CS should engage":"Route to support"}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="csm-section">
        <h2>All Open Tickets ({filtered.length})</h2>
        <div className="csm-filters">
          {["all","high","medium","low"].map(s=><button key={s} className={`csm-fbtn ${sevF===s?"active":""} ${s}`} onClick={()=>setSevF(s)}>{s==="all"?"All":s.charAt(0).toUpperCase()+s.slice(1)}</button>)}
        </div>
        <div className="csm-table-wrap">
          <table>
            <thead><tr><th>Account</th><th>Severity</th><th>Subject</th><th>Created</th><th>Status</th><th>Replies</th></tr></thead>
            <tbody>
              {filtered.map((t,i) => (
                <tr key={i} className="csm-row" onClick={()=>onSelect(t.account)}>
                  <td className="csm-acct-name">{t.account.name}</td>
                  <td><span className={`csm-sev ${t.severity}`}>{t.severity}</span></td>
                  <td>{t.subject}</td>
                  <td>{t.created}</td>
                  <td>{t.status}</td>
                  <td>{t.replies}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── 6. Usage & Engagement View ────────────────────────────────── */
function UsageView({ onSelect }) {
  const [sortBy, setSortBy] = useState("activation");
  const [dir, setDir] = useState("asc");
  const toggle = (col) => { if (sortBy===col) setDir(d=>d==="asc"?"desc":"asc"); else { setSortBy(col); setDir("asc"); } };

  const totalActive = ACCOUNTS.reduce((s,a)=>s+a.activeUsers,0);
  const totalLicensed = ACCOUNTS.reduce((s,a)=>s+a.licensedUsers,0);
  const avgActivation = Math.round(totalActive/totalLicensed*100);
  const declining = ACCOUNTS.filter(a=>a.usage.trend30d<-5).length;
  const lowAdoption = ACCOUNTS.filter(a=>a.activeUsers/a.licensedUsers<0.5).length;

  const sorted = [...ACCOUNTS].sort((a,b) => {
    const av = sortBy==="activation" ? a.activeUsers/a.licensedUsers : sortBy==="trend30d" ? a.usage.trend30d : a[sortBy];
    const bv = sortBy==="activation" ? b.activeUsers/b.licensedUsers : sortBy==="trend30d" ? b.usage.trend30d : b[sortBy];
    return dir==="asc" ? av-bv : bv-av;
  });

  // Feature adoption averages
  const features = ["search","tagging","sharing","integrations","bulkUpload"];
  const featureAvgs = {};
  features.forEach(f => { featureAvgs[f] = Math.round(ACCOUNTS.reduce((s,a)=>s+a.featureAdoption[f],0)/ACCOUNTS.length); });

  const SH = ({ col, children }) => <th className="sortable" onClick={()=>toggle(col)}>{children} {sortBy===col?(dir==="asc"?"↑":"↓"):""}</th>;

  return (
    <div>
      <div className="csm-view-head"><div><h1>📊 Usage & Engagement</h1><p>Active users, feature adoption, trends & anomalies</p></div></div>

      <div className="csm-metrics">
        <div className="csm-metric"><div className="csm-metric-label">Total Active</div><div className="csm-metric-val">{totalActive}</div><div className="csm-metric-sub">of {totalLicensed} licensed</div></div>
        <div className="csm-metric"><div className="csm-metric-label">Avg Activation</div><div className="csm-metric-val">{avgActivation}%</div></div>
        <div className="csm-metric alert"><div className="csm-metric-label">Declining</div><div className="csm-metric-val">{declining}</div><div className="csm-metric-sub">usage trending down</div></div>
        <div className="csm-metric alert"><div className="csm-metric-label">Low Adoption</div><div className="csm-metric-val">{lowAdoption}</div><div className="csm-metric-sub">&lt; 50% activation</div></div>
      </div>

      <div className="csm-section">
        <h2>Feature Adoption (avg across book)</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:10}}>
          {features.map(f => (
            <div key={f} style={{display:"flex",alignItems:"center",gap:8,background:"var(--card)",padding:"10px 12px",borderRadius:"var(--radius)",border:"1px solid var(--border)"}}>
              <span className="csm-feat-label">{f}</span>
              <div className="csm-feat-track" style={{flex:1}}><div className="csm-feat-fill" style={{width:`${featureAvgs[f]}%`,background:featureAvgs[f]>60?"var(--green)":featureAvgs[f]>30?"var(--amber)":"var(--red)"}} /></div>
              <span className="csm-feat-pct">{featureAvgs[f]}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="csm-section">
        <h2>Account Detail</h2>
        <div className="csm-table-wrap">
          <table>
            <thead><tr>
              <th>Account</th><th>Tier</th><SH col="activation">Activation</SH><SH col="trend30d">30d Trend</SH>
              <th>DAU</th><th>Searches</th><th>Top Feature</th><th>Lowest Feature</th>
            </tr></thead>
            <tbody>
              {sorted.map(a => {
                const feats = Object.entries(a.featureAdoption).sort((x,y)=>y[1]-x[1]);
                return (
                  <tr key={a.id} className="csm-row" onClick={()=>onSelect(a)}>
                    <td className="csm-acct-name">{a.name}</td>
                    <td><span className="csm-badge tier">{a.tier}</span></td>
                    <td>{Math.round(a.activeUsers/a.licensedUsers*100)}%</td>
                    <td className={a.usage.trend30d<-5?"txt-red":a.usage.trend30d>5?"txt-green":""}>{a.usage.trend30d>0?"+":""}{a.usage.trend30d}%</td>
                    <td>{a.usage.dau}</td>
                    <td>{a.usage.searches}</td>
                    <td><span className="csm-sig low">{feats[0][0]} {feats[0][1]}%</span></td>
                    <td><span className="csm-sig high">{feats[feats.length-1][0]} {feats[feats.length-1][1]}%</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── 7. Recommended Actions View ───────────────────────────────── */
function ActionsView({ onSelect, setToast }) {
  const [prioF, setPrioF] = useState("all");
  const [dismissed, setDismissed] = useState(() => load("dismissed_actions", []));

  const allRecs = getAllActions().map(r => ({ ...r, key: `${r.account.id}-${r.action.slice(0,30)}` }));
  const filtered = allRecs
    .filter(r => !dismissed.includes(r.key))
    .filter(r => prioF === "all" || r.priority === prioF)
    .sort((a,b) => { const p = {critical:0,high:1,medium:2,low:3}; return (p[a.priority]||9) - (p[b.priority]||9) || a.account.healthScore - b.account.healthScore; });

  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  allRecs.filter(r=>!dismissed.includes(r.key)).forEach(r => { counts[r.priority] = (counts[r.priority]||0)+1; });

  function dismiss(key) {
    const next = [...dismissed, key];
    setDismissed(next);
    save("dismissed_actions", next);
  }

  return (
    <div>
      <div className="csm-view-head">
        <div><h1>💡 Recommended CS Actions</h1><p>Proactive steps based on risk signals, lifecycle & support data</p></div>
        <div className="csm-head-actions">
          <button className="csm-btn" onClick={() => { const txt = filtered.map(r=>`[${r.priority.toUpperCase()}] ${r.account.name}: ${r.action}`).join("\n"); copyText(txt, setToast); }}>📋 Copy</button>
          <button className="csm-btn" onClick={() => emailSummary("[OpenAsset CS] Recommended Actions", filtered.slice(0,20).map(r=>`[${r.priority.toUpperCase()}] ${r.account.name}: ${r.action}`).join("\n\n"), setToast)}>✉️ Email</button>
        </div>
      </div>

      <div className="csm-metrics">
        <div className="csm-metric alert"><div className="csm-metric-label">Critical</div><div className="csm-metric-val">{counts.critical}</div><div className="csm-metric-sub">act today</div></div>
        <div className="csm-metric"><div className="csm-metric-label">High</div><div className="csm-metric-val">{counts.high}</div><div className="csm-metric-sub">this week</div></div>
        <div className="csm-metric"><div className="csm-metric-label">Medium</div><div className="csm-metric-val">{counts.medium}</div></div>
        <div className="csm-metric"><div className="csm-metric-label">Dismissed</div><div className="csm-metric-val">{dismissed.length}</div></div>
      </div>

      <div className="csm-filters">
        <label>Priority:</label>
        {["all","critical","high","medium","low"].map(p=><button key={p} className={`csm-fbtn ${prioF===p?"active":""} ${p}`} onClick={()=>setPrioF(p)}>{p==="all"?"All":p.charAt(0).toUpperCase()+p.slice(1)}</button>)}
      </div>

      <div>
        {filtered.map((r,i) => (
          <div key={i} className="csm-action-card">
            <div className={`csm-action-stripe ${r.priority}`} />
            <div className="csm-action-body" onClick={()=>onSelect(r.account)}>
              <div className="csm-action-top">
                <span className="csm-acct-name">{r.account.name}</span>
                <Health score={r.account.healthScore} />
                <span className="csm-badge tier">{r.account.tier}</span>
                <span className="csm-badge stage">{r.account.stage}</span>
              </div>
              <div className="csm-action-text">{r.action}</div>
            </div>
            <button className="csm-dismiss" onClick={()=>dismiss(r.key)} title="Mark done / dismiss">✓</button>
          </div>
        ))}
        {filtered.length === 0 && <div className="csm-empty">No pending actions — nice work! 🎉</div>}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
   MAIN APP
   ──────────────────────────────────────────────────────────────── */
const NAV = [
  { id: "priority", label: "Start of Day", icon: "☀️", key: "1" },
  { id: "risk", label: "Risk Signals", icon: "🚨", key: "2" },
  { id: "accounts", label: "Account View", icon: "👥", key: "3" },
  { id: "lifecycle", label: "Lifecycle", icon: "📍", key: "4" },
  { id: "support", label: "Support", icon: "🎫", key: "5" },
  { id: "usage", label: "Usage & Engagement", icon: "📊", key: "6" },
  { id: "actions", label: "Actions", icon: "💡", key: "7" },
];

export default function OpenAssetCockpit() {
  const [view, setView] = useState(() => load("view", "priority"));
  const [selected, setSelected] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [toast, setToast] = useState(null);

  const goTo = useCallback((v) => { setView(v); save("view", v); }, []);
  const onSelect = useCallback((a) => { setSelected(a); setShowSearch(false); }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "/") { e.preventDefault(); setShowSearch(true); }
      if (e.key === "?") { e.preventDefault(); setShowShortcuts(s=>!s); }
      if (e.key === "Escape") { setSelected(null); setShowSearch(false); setShowShortcuts(false); }
      const n = parseInt(e.key);
      if (n >= 1 && n <= 7) goTo(NAV[n-1].id);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goTo]);

  const viewProps = { onSelect, goTo, setToast };

  return (
    <>
      <style>{CSS}</style>
      <div className="csm-app">
        <div className="csm-sidebar">
          <div className="csm-sidebar-head">
            <div className="csm-logo">
              <div className="csm-logo-icon">OA</div>
              <div><div className="csm-logo-title">OpenAsset</div><div className="csm-logo-sub">CSM Cockpit</div></div>
            </div>
          </div>
          <button className="csm-search-btn" onClick={()=>setShowSearch(true)}>🔍 <span>Search accounts...</span><kbd>/</kbd></button>
          <div className="csm-nav">
            {NAV.map(n => (
              <button key={n.id} className={`csm-nav-item ${view===n.id?"active":""}`} onClick={()=>goTo(n.id)}>
                <span>{n.icon}</span><span>{n.label}</span><kbd>{n.key}</kbd>
              </button>
            ))}
          </div>
          <div className="csm-sidebar-foot">
            <div style={{marginBottom:8,fontSize:11}}>{CSM.name} · {CSM.quarter}</div>
            <button onClick={()=>setShowShortcuts(true)}>⌨️ <span>Shortcuts</span><kbd>?</kbd></button>
          </div>
        </div>

        <div className="csm-main">
          {view === "priority" && <PriorityView {...viewProps} />}
          {view === "risk" && <RiskView {...viewProps} />}
          {view === "accounts" && <AccountsView {...viewProps} />}
          {view === "lifecycle" && <LifecycleView {...viewProps} />}
          {view === "support" && <SupportView {...viewProps} />}
          {view === "usage" && <UsageView {...viewProps} />}
          {view === "actions" && <ActionsView {...viewProps} />}
        </div>

        {selected && <AccountDetail account={selected} onClose={()=>setSelected(null)} setToast={setToast} />}
        {showSearch && <SearchModal onSelect={onSelect} onClose={()=>setShowSearch(false)} />}
        {showShortcuts && <ShortcutsModal onClose={()=>setShowShortcuts(false)} />}
        {toast && <Toast message={toast} onDone={()=>setToast(null)} />}
      </div>
    </>
  );
}
