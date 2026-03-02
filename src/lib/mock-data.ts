export type LeadStatus = 'Lead' | 'MQL' | 'SQL' | 'Opportunity' | 'Closed Won'
export type CampaignHealth = 'healthy' | 'attention' | 'critical'
export type CampaignType = 'nurture' | 'cold-outbound' | 'event-followup' | 're-engagement' | 'post-conversation' | 'agentic-nurture'
export type ActivityType = 'email_sent' | 'email_opened' | 'email_replied' | 'meeting_booked' | 'lead_scored' | 'signal_detected' | 'agent_conversation' | 'campaign_health' | 'lead_moved' | 'ae_notified'

export interface Lead {
  id: string
  name: string
  email: string
  company: string
  title: string
  score: number
  scoreTrend: number
  status: LeadStatus
  topSignal: string
  currentCampaign: string
  lastActivity: Date
  assignedAgent: string
  warmContext: string
  engagement: number
  intent: number
  fit: number
  recency: number
  signals: string[]
  timeline: TimelineEntry[]
}

export interface TimelineEntry {
  date: Date
  type: string
  description: string
}

export interface Campaign {
  id: string
  name: string
  type: CampaignType
  health: CampaignHealth
  activeLeads: number
  emailsSent: number
  openRate: number
  openRateTrend: number
  clickRate: number
  clickRateTrend: number
  replyRate: number
  replyRateTrend: number
  meetingsBooked: number
  pipeline: number
  emails: CampaignEmail[]
  createdAt: Date
}

export interface CampaignEmail {
  id: string
  subject: string
  position: number
  sent: number
  opened: number
  clicked: number
  replied: number
  openRate: number
  clickRate: number
  cta: string
  ctaClicks: number
}

export interface Account {
  id: string
  company: string
  score: number
  scoreTrend: number
  topSignal: string
  hotLeads: number
  totalLeads: number
  recommendation: string
  leadIds: string[]
}

export interface ActivityEvent {
  id: string
  type: ActivityType
  description: string
  leadName?: string
  company?: string
  campaign?: string
  timestamp: Date
  detail?: string
}

export interface AgentMessage {
  id: string
  role: 'agent' | 'user'
  content: string
  timestamp: Date
  type?: 'text' | 'recommendation' | 'approval' | 'stream' | 'briefing'
  steps?: AgentStep[]
  recommendation?: AgentRecommendation
}

export interface AgentStep {
  label: string
  status: 'pending' | 'running' | 'done'
  detail?: string
}

export interface AgentRecommendation {
  id: string
  title: string
  description: string
  type: 'campaign-draft' | 'fix' | 'transition' | 'suggestion'
  status: 'pending' | 'approved' | 'dismissed'
  data?: Record<string, unknown>
}

export interface HubSpotList {
  id: string
  name: string
  leadCount: number
  lastUpdated: Date
  type: string
}

export interface LeadCapture {
  month: string
  forms: number
  agentConversations: number
  total: number
}

const now = new Date()
const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000)
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000)
const minsAgo = (m: number) => new Date(now.getTime() - m * 60000)

export const leads: Lead[] = [
  {
    id: 'l1', name: 'Sarah Chen', email: 'sarah.chen@datadog.com', company: 'Datadog',
    title: 'VP of Engineering', score: 92, scoreTrend: 8, status: 'SQL',
    topSignal: 'Pricing page 3x in 2hrs', currentCampaign: 'Enterprise ABM Q1',
    lastActivity: hoursAgo(2), assignedAgent: 'Agent Alpha',
    warmContext: 'Visited pricing page 3 times in 2 hours. Had an 8-minute agent conversation about enterprise features and SSO integration. Previously downloaded the SOC2 compliance whitepaper. Company recently raised Series D.',
    engagement: 28, intent: 24, fit: 23, recency: 17,
    signals: ['3x pricing page visits (2hrs ago)', '8-min agent conversation about enterprise SSO', 'Downloaded SOC2 whitepaper', 'Series D funding ($150M)'],
    timeline: [
      { date: hoursAgo(2), type: 'web_visit', description: 'Visited pricing page (3rd time today)' },
      { date: hoursAgo(5), type: 'agent_conversation', description: '8-min conversation about enterprise features and SSO' },
      { date: daysAgo(3), type: 'content_download', description: 'Downloaded SOC2 compliance whitepaper' },
      { date: daysAgo(7), type: 'email_opened', description: 'Opened "Enterprise Security Features" email' },
    ]
  },
  {
    id: 'l2', name: 'Marcus Johnson', email: 'marcus.j@stripe.com', company: 'Stripe',
    title: 'Director of DevOps', score: 85, scoreTrend: 12, status: 'MQL',
    topSignal: 'Competitor comparison on G2', currentCampaign: 'Competitor Displacement',
    lastActivity: hoursAgo(6), assignedAgent: 'Agent Alpha',
    warmContext: 'Researching competitors on G2 and TrustRadius. Replied to a cold email asking about migration support. Company is scaling infrastructure team (3 new DevOps hires in 60 days).',
    engagement: 22, intent: 25, fit: 22, recency: 16,
    signals: ['G2 competitor comparison', 'Replied asking about migration', '3 DevOps hires in 60 days', 'TrustRadius research activity'],
    timeline: [
      { date: hoursAgo(6), type: 'email_replied', description: 'Replied asking about migration support timeline' },
      { date: daysAgo(1), type: 'signal', description: 'G2 competitor comparison research detected' },
      { date: daysAgo(2), type: 'enrichment', description: '3 new DevOps hires at Stripe in 60 days' },
      { date: daysAgo(5), type: 'email_clicked', description: 'Clicked migration guide link' },
    ]
  },
  {
    id: 'l3', name: 'Emily Rodriguez', email: 'emily.r@figma.com', company: 'Figma',
    title: 'Head of Platform', score: 78, scoreTrend: -3, status: 'MQL',
    topSignal: 'Webinar attended + pricing visit', currentCampaign: 'Webinar Follow-Up Feb',
    lastActivity: daysAgo(1), assignedAgent: 'Agent Beta',
    warmContext: 'Attended the Feb product webinar and stayed for full Q&A. Visited pricing page the next day. Previously had a 5-min agent conversation about API integrations but didn\'t book.',
    engagement: 24, intent: 20, fit: 20, recency: 14,
    signals: ['Webinar full attendance + Q&A', 'Pricing page visit (next day)', '5-min agent conversation about APIs', 'Product page 4x visits this month'],
    timeline: [
      { date: daysAgo(1), type: 'web_visit', description: 'Visited pricing page after webinar' },
      { date: daysAgo(2), type: 'event', description: 'Attended Feb product webinar (full session + Q&A)' },
      { date: daysAgo(10), type: 'agent_conversation', description: '5-min conversation about API integration capabilities' },
      { date: daysAgo(14), type: 'email_opened', description: 'Opened webinar invitation email' },
    ]
  },
  {
    id: 'l4', name: 'James Park', email: 'james.park@notion.so', company: 'Notion',
    title: 'Engineering Manager', score: 71, scoreTrend: 5, status: 'Lead',
    topSignal: 'Content download + blog visits', currentCampaign: 'Content Nurture',
    lastActivity: daysAgo(2), assignedAgent: 'Agent Beta',
    warmContext: 'Downloaded the "Scaling DevOps Teams" guide and has read 4 blog posts this month. Low intent signals but high fit score. No direct conversation yet.',
    engagement: 18, intent: 14, fit: 24, recency: 15,
    signals: ['Downloaded scaling guide', '4 blog posts this month', 'ICP match: engineering leader at Series C', 'No direct engagement yet'],
    timeline: [
      { date: daysAgo(2), type: 'content_download', description: 'Downloaded "Scaling DevOps Teams" guide' },
      { date: daysAgo(3), type: 'web_visit', description: 'Read blog: "CI/CD Best Practices"' },
      { date: daysAgo(5), type: 'web_visit', description: 'Read blog: "Infrastructure as Code"' },
      { date: daysAgo(8), type: 'web_visit', description: 'Read blog: "Monitoring at Scale"' },
    ]
  },
  {
    id: 'l5', name: 'Priya Sharma', email: 'priya@hashicorp.com', company: 'HashiCorp',
    title: 'Sr. Platform Engineer', score: 67, scoreTrend: 0, status: 'MQL',
    topSignal: 'Demo request form submitted', currentCampaign: 'Demo Request Follow-Up',
    lastActivity: daysAgo(1), assignedAgent: 'Agent Alpha',
    warmContext: 'Submitted a demo request form mentioning Terraform integration needs. Has CRM history from a previous sales cycle 8 months ago that didn\'t close. New budget cycle starting.',
    engagement: 16, intent: 22, fit: 18, recency: 11,
    signals: ['Demo request: Terraform integration', 'Previous sales cycle (8mo ago)', 'Budget cycle starting Q1', 'Visited integrations page 2x'],
    timeline: [
      { date: daysAgo(1), type: 'form_submission', description: 'Demo request: "Need Terraform integration for our IaC pipeline"' },
      { date: daysAgo(3), type: 'web_visit', description: 'Visited integrations page (2nd time)' },
      { date: daysAgo(180), type: 'deal_history', description: 'Previous opportunity: $45K, lost to timing' },
    ]
  },
  {
    id: 'l6', name: 'Alex Turner', email: 'alex.t@cloudflare.com', company: 'Cloudflare',
    title: 'CTO', score: 88, scoreTrend: 15, status: 'SQL',
    topSignal: 'Executive hire + funding signal', currentCampaign: 'Enterprise ABM Q1',
    lastActivity: hoursAgo(4), assignedAgent: 'Agent Alpha',
    warmContext: 'CTO just hired 3 months ago. Company announced expansion into enterprise segment. Visited product page 6 times, pricing 2 times. Had 12-min agent conversation about enterprise deployment options.',
    engagement: 26, intent: 23, fit: 24, recency: 15,
    signals: ['New CTO (3 months)', 'Enterprise expansion announcement', '12-min agent conversation', 'Product page 6x, pricing 2x'],
    timeline: [
      { date: hoursAgo(4), type: 'agent_conversation', description: '12-min conversation about enterprise deployment and scaling' },
      { date: daysAgo(1), type: 'web_visit', description: 'Product page visit (6th this month)' },
      { date: daysAgo(2), type: 'enrichment', description: 'New CTO hire detected at Cloudflare' },
      { date: daysAgo(3), type: 'web_visit', description: 'Pricing page visit' },
    ]
  },
  {
    id: 'l7', name: 'Rachel Kim', email: 'rachel.kim@vercel.com', company: 'Vercel',
    title: 'VP of Sales', score: 45, scoreTrend: -8, status: 'Lead',
    topSignal: 'Email opened, no clicks', currentCampaign: 'Content Nurture',
    lastActivity: daysAgo(8), assignedAgent: 'Agent Beta',
    warmContext: 'Opened 3 emails but never clicked. No website visits in 2 weeks. Title is VP Sales, not typical buyer persona. May be evaluating for internal use.',
    engagement: 10, intent: 8, fit: 15, recency: 12,
    signals: ['3 emails opened, 0 clicks', 'No website visits (14 days)', 'VP Sales - atypical persona', 'Low engagement trend'],
    timeline: [
      { date: daysAgo(8), type: 'email_opened', description: 'Opened "Q1 Product Updates" email (no click)' },
      { date: daysAgo(15), type: 'email_opened', description: 'Opened "Customer Story: Acme Corp" email (no click)' },
      { date: daysAgo(22), type: 'email_opened', description: 'Opened welcome email (no click)' },
    ]
  },
  {
    id: 'l8', name: 'David Chen', email: 'david.c@twilio.com', company: 'Twilio',
    title: 'Director of Engineering', score: 73, scoreTrend: 3, status: 'MQL',
    topSignal: 'Bombora intent surge', currentCampaign: 'Intent-Based Outreach',
    lastActivity: daysAgo(1), assignedAgent: 'Agent Alpha',
    warmContext: 'Bombora showing keyword surges for "DevOps automation" and "CI/CD tools". Visited 2 case study pages. No direct conversation yet but fits ICP perfectly.',
    engagement: 14, intent: 24, fit: 22, recency: 13,
    signals: ['Bombora surge: DevOps automation', 'Bombora surge: CI/CD tools', '2 case study page visits', 'ICP fit: Director at $1B+ company'],
    timeline: [
      { date: daysAgo(1), type: 'signal', description: 'Bombora keyword surge: "DevOps automation", "CI/CD tools"' },
      { date: daysAgo(3), type: 'web_visit', description: 'Viewed case study: "How Acme scaled their pipeline"' },
      { date: daysAgo(5), type: 'web_visit', description: 'Viewed case study: "Enterprise DevOps transformation"' },
    ]
  },
  {
    id: 'l9', name: 'Lisa Wang', email: 'lisa.w@gitlab.com', company: 'GitLab',
    title: 'Head of Infrastructure', score: 58, scoreTrend: -5, status: 'MQL',
    topSignal: 'Completed sequence, no conversion', currentCampaign: 'Cold Outbound Batch 3',
    lastActivity: daysAgo(5), assignedAgent: 'Agent Beta',
    warmContext: 'Completed a 5-email cold sequence. Opened 4/5 emails, clicked once on the ROI calculator but didn\'t complete it. Good engagement but no conversion. Candidate for re-engagement with different angle.',
    engagement: 16, intent: 12, fit: 20, recency: 10,
    signals: ['4/5 emails opened', 'ROI calculator click (incomplete)', 'Sequence completed, no conversion', 'Re-engagement candidate'],
    timeline: [
      { date: daysAgo(5), type: 'email_opened', description: 'Opened email 5/5 "Last chance: ROI calculator" (no click)' },
      { date: daysAgo(8), type: 'email_clicked', description: 'Clicked ROI calculator link (abandoned mid-flow)' },
      { date: daysAgo(11), type: 'email_opened', description: 'Opened email 3/5 "How GitLab-like teams use us"' },
    ]
  },
  {
    id: 'l10', name: 'Tom Bradley', email: 'tom.b@shopify.com', company: 'Shopify',
    title: 'Staff Engineer', score: 34, scoreTrend: -12, status: 'Lead',
    topSignal: 'Unresponsive (30 days)', currentCampaign: 'Cold Outbound Batch 2',
    lastActivity: daysAgo(30), assignedAgent: 'Agent Beta',
    warmContext: 'Added via LinkedIn import 6 weeks ago. 0/4 emails opened. No website visits. No signal activity. Likely deliverability issue or wrong contact.',
    engagement: 4, intent: 5, fit: 18, recency: 7,
    signals: ['0/4 emails opened', 'No website activity', 'No intent signals', 'Potential deliverability issue'],
    timeline: [
      { date: daysAgo(30), type: 'email_sent', description: 'Email 4/4 sent — not opened' },
      { date: daysAgo(37), type: 'email_sent', description: 'Email 3/4 sent — not opened' },
      { date: daysAgo(44), type: 'email_sent', description: 'Email 2/4 sent — not opened' },
    ]
  },
  {
    id: 'l11', name: 'Nina Patel', email: 'nina@amplitude.com', company: 'Amplitude',
    title: 'VP Product', score: 82, scoreTrend: 6, status: 'SQL',
    topSignal: 'Meeting booked via agent', currentCampaign: 'Enterprise ABM Q1',
    lastActivity: hoursAgo(8), assignedAgent: 'Agent Alpha',
    warmContext: 'Booked a meeting through the website agent after a 15-min conversation about analytics integration. Previously attended a webinar and downloaded 2 case studies. Enterprise account with $80K pipeline potential.',
    engagement: 27, intent: 22, fit: 20, recency: 13,
    signals: ['Meeting booked (tomorrow 2pm)', '15-min agent conversation', '2 case study downloads', 'Webinar attendee'],
    timeline: [
      { date: hoursAgo(8), type: 'meeting_booked', description: 'Meeting booked: Tomorrow 2:00 PM with AE Jake Morrison' },
      { date: hoursAgo(8), type: 'agent_conversation', description: '15-min conversation about analytics integration needs' },
      { date: daysAgo(5), type: 'content_download', description: 'Downloaded "Analytics Pipeline" case study' },
    ]
  },
  {
    id: 'l12', name: 'Kevin Zhao', email: 'kevin@databricks.com', company: 'Databricks',
    title: 'Engineering Lead', score: 61, scoreTrend: 2, status: 'MQL',
    topSignal: 'Webinar registered, no-show', currentCampaign: 'Webinar Follow-Up Feb',
    lastActivity: daysAgo(3), assignedAgent: 'Agent Beta',
    warmContext: 'Registered for the Feb webinar but didn\'t attend. Has visited the product page twice since. Databricks is a target account with 2 other contacts in CRM. Worth a personalized follow-up.',
    engagement: 12, intent: 16, fit: 22, recency: 11,
    signals: ['Webinar registered, no-show', 'Product page 2x since', '2 other contacts at Databricks', 'Target account'],
    timeline: [
      { date: daysAgo(3), type: 'web_visit', description: 'Product page visit (2nd since webinar registration)' },
      { date: daysAgo(5), type: 'event', description: 'Registered for Feb webinar — did not attend' },
      { date: daysAgo(12), type: 'email_opened', description: 'Opened webinar invitation' },
    ]
  },
]

export const campaigns: Campaign[] = [
  {
    id: 'c1', name: 'Enterprise ABM Q1', type: 'nurture', health: 'healthy',
    activeLeads: 47, emailsSent: 892, openRate: 48.2, openRateTrend: 3.1,
    clickRate: 12.4, clickRateTrend: 1.2, replyRate: 8.7, replyRateTrend: 0.5,
    meetingsBooked: 12, pipeline: 340000, createdAt: daysAgo(45),
    emails: [
      { id: 'e1', subject: 'Quick question about your infrastructure', position: 1, sent: 47, opened: 24, clicked: 8, replied: 5, openRate: 51.1, clickRate: 17.0, cta: 'Book a call', ctaClicks: 6 },
      { id: 'e2', subject: 'Case study: How Acme scaled 10x', position: 2, sent: 42, opened: 21, clicked: 7, replied: 3, openRate: 50.0, clickRate: 16.7, cta: 'Read case study', ctaClicks: 7 },
      { id: 'e3', subject: 'Your team vs. industry benchmarks', position: 3, sent: 38, opened: 17, clicked: 5, replied: 2, openRate: 44.7, clickRate: 13.2, cta: 'ROI calculator', ctaClicks: 4 },
      { id: 'e4', subject: 'One more thing before I go...', position: 4, sent: 35, opened: 15, clicked: 4, replied: 2, openRate: 42.9, clickRate: 11.4, cta: 'Book a call', ctaClicks: 3 },
    ]
  },
  {
    id: 'c2', name: 'Competitor Displacement', type: 'cold-outbound', health: 'attention',
    activeLeads: 89, emailsSent: 1240, openRate: 28.5, openRateTrend: -5.2,
    clickRate: 6.1, clickRateTrend: -1.8, replyRate: 3.2, replyRateTrend: -0.7,
    meetingsBooked: 5, pipeline: 125000, createdAt: daysAgo(30),
    emails: [
      { id: 'e5', subject: 'Switching from [Competitor]? Here\'s what to know', position: 1, sent: 89, opened: 29, clicked: 8, replied: 4, openRate: 32.6, clickRate: 9.0, cta: 'Migration guide', ctaClicks: 6 },
      { id: 'e6', subject: 'What [Competitor] users wish they knew', position: 2, sent: 76, opened: 19, clicked: 4, replied: 2, openRate: 25.0, clickRate: 5.3, cta: 'Comparison page', ctaClicks: 3 },
      { id: 'e7', subject: 'Migration takes 15 minutes, not 15 days', position: 3, sent: 64, opened: 15, clicked: 3, replied: 1, openRate: 23.4, clickRate: 4.7, cta: 'Book a demo', ctaClicks: 2 },
    ]
  },
  {
    id: 'c3', name: 'Webinar Follow-Up Feb', type: 'event-followup', health: 'healthy',
    activeLeads: 156, emailsSent: 468, openRate: 52.3, openRateTrend: 1.8,
    clickRate: 15.2, clickRateTrend: 2.1, replyRate: 6.4, replyRateTrend: 0.3,
    meetingsBooked: 8, pipeline: 210000, createdAt: daysAgo(5),
    emails: [
      { id: 'e8', subject: 'Thanks for joining us — here\'s what you missed', position: 1, sent: 156, opened: 85, clicked: 28, replied: 12, openRate: 54.5, clickRate: 17.9, cta: 'Watch recording', ctaClicks: 22 },
      { id: 'e9', subject: 'The slides you asked for + a bonus', position: 2, sent: 132, opened: 66, clicked: 18, replied: 6, openRate: 50.0, clickRate: 13.6, cta: 'Download slides', ctaClicks: 15 },
    ]
  },
  {
    id: 'c4', name: 'Cold Outbound Batch 3', type: 'cold-outbound', health: 'critical',
    activeLeads: 210, emailsSent: 2100, openRate: 15.3, openRateTrend: -8.7,
    clickRate: 2.1, clickRateTrend: -2.3, replyRate: 1.1, replyRateTrend: -1.2,
    meetingsBooked: 2, pipeline: 35000, createdAt: daysAgo(21),
    emails: [
      { id: 'e10', subject: 'Quick question about your stack', position: 1, sent: 210, opened: 38, clicked: 6, replied: 3, openRate: 18.1, clickRate: 2.9, cta: 'Book a call', ctaClicks: 2 },
      { id: 'e11', subject: 'This might save your team 10hrs/week', position: 2, sent: 185, opened: 24, clicked: 3, replied: 1, openRate: 13.0, clickRate: 1.6, cta: 'Case study', ctaClicks: 1 },
      { id: 'e12', subject: 'Last follow up from me', position: 3, sent: 160, opened: 18, clicked: 2, replied: 0, openRate: 11.3, clickRate: 1.3, cta: 'Reply to chat', ctaClicks: 0 },
    ]
  },
  {
    id: 'c5', name: 'Content Nurture', type: 'agentic-nurture', health: 'healthy',
    activeLeads: 324, emailsSent: 3890, openRate: 38.6, openRateTrend: 0.8,
    clickRate: 9.8, clickRateTrend: 0.4, replyRate: 4.2, replyRateTrend: -0.1,
    meetingsBooked: 6, pipeline: 95000, createdAt: daysAgo(90),
    emails: [
      { id: 'e13', subject: 'Weekly insight: [Dynamic topic]', position: 1, sent: 324, opened: 130, clicked: 35, replied: 14, openRate: 40.1, clickRate: 10.8, cta: 'Read article', ctaClicks: 28 },
      { id: 'e14', subject: 'New guide: [Dynamic based on interest]', position: 2, sent: 280, opened: 106, clicked: 28, replied: 8, openRate: 37.9, clickRate: 10.0, cta: 'Download guide', ctaClicks: 22 },
    ]
  },
  {
    id: 'c6', name: 'Demo Request Follow-Up', type: 'post-conversation', health: 'healthy',
    activeLeads: 18, emailsSent: 54, openRate: 72.2, openRateTrend: 4.5,
    clickRate: 28.4, clickRateTrend: 3.2, replyRate: 18.5, replyRateTrend: 1.8,
    meetingsBooked: 9, pipeline: 280000, createdAt: daysAgo(14),
    emails: [
      { id: 'e15', subject: 'Following up on your demo request', position: 1, sent: 18, opened: 14, clicked: 6, replied: 4, openRate: 77.8, clickRate: 33.3, cta: 'Book a demo', ctaClicks: 5 },
      { id: 'e16', subject: 'Your personalized demo is ready', position: 2, sent: 14, opened: 9, clicked: 4, replied: 2, openRate: 64.3, clickRate: 28.6, cta: 'Watch demo', ctaClicks: 3 },
    ]
  },
]

export const accounts: Account[] = [
  { id: 'a1', company: 'Datadog', score: 92, scoreTrend: 8, topSignal: 'VP pricing page 3x in 2hrs', hotLeads: 2, totalLeads: 3, recommendation: 'AE outreach today — VP actively evaluating', leadIds: ['l1'] },
  { id: 'a2', company: 'Cloudflare', score: 88, scoreTrend: 15, topSignal: 'New CTO + enterprise expansion', hotLeads: 1, totalLeads: 2, recommendation: 'Schedule executive briefing this week', leadIds: ['l6'] },
  { id: 'a3', company: 'Stripe', score: 85, scoreTrend: 12, topSignal: 'Competitor research + replied to email', hotLeads: 1, totalLeads: 4, recommendation: 'Send migration comparison — they are evaluating', leadIds: ['l2'] },
  { id: 'a4', company: 'Amplitude', score: 82, scoreTrend: 6, topSignal: 'Meeting booked via agent', hotLeads: 1, totalLeads: 2, recommendation: 'Prep AE for tomorrow\'s meeting with full context', leadIds: ['l11'] },
  { id: 'a5', company: 'Figma', score: 78, scoreTrend: -3, topSignal: 'Webinar attended + pricing visit', hotLeads: 0, totalLeads: 2, recommendation: 'Send personalized webinar follow-up with API demo', leadIds: ['l3'] },
  { id: 'a6', company: 'Twilio', score: 73, scoreTrend: 3, topSignal: 'Bombora intent surge', hotLeads: 0, totalLeads: 1, recommendation: 'Trigger intent-based outreach sequence', leadIds: ['l8'] },
  { id: 'a7', company: 'Notion', score: 71, scoreTrend: 5, topSignal: 'Content consumption pattern', hotLeads: 0, totalLeads: 1, recommendation: 'Continue nurture — next touch: case study', leadIds: ['l4'] },
  { id: 'a8', company: 'HashiCorp', score: 67, scoreTrend: 0, topSignal: 'Demo request + past opportunity', hotLeads: 0, totalLeads: 1, recommendation: 'Prioritize demo — returning prospect with budget', leadIds: ['l5'] },
  { id: 'a9', company: 'Databricks', score: 61, scoreTrend: 2, topSignal: 'Multi-contact interest', hotLeads: 0, totalLeads: 3, recommendation: 'Send webinar recording + account-level outreach', leadIds: ['l12'] },
  { id: 'a10', company: 'GitLab', score: 58, scoreTrend: -5, topSignal: 'Sequence complete, no conversion', hotLeads: 0, totalLeads: 1, recommendation: 'Move to re-engagement with new angle', leadIds: ['l9'] },
]

export const activityFeed: ActivityEvent[] = [
  { id: 'act1', type: 'meeting_booked', description: 'Meeting booked with Nina Patel (Amplitude) — Tomorrow 2:00 PM', leadName: 'Nina Patel', company: 'Amplitude', campaign: 'Enterprise ABM Q1', timestamp: hoursAgo(1) },
  { id: 'act2', type: 'agent_conversation', description: '12-min agent conversation with Alex Turner (Cloudflare) about enterprise deployment', leadName: 'Alex Turner', company: 'Cloudflare', campaign: 'Enterprise ABM Q1', timestamp: hoursAgo(4) },
  { id: 'act3', type: 'email_replied', description: 'Marcus Johnson (Stripe) replied asking about migration support', leadName: 'Marcus Johnson', company: 'Stripe', campaign: 'Competitor Displacement', timestamp: hoursAgo(6) },
  { id: 'act4', type: 'lead_scored', description: 'Alex Turner (Cloudflare) score jumped from 73 to 88 (+15)', leadName: 'Alex Turner', company: 'Cloudflare', timestamp: hoursAgo(4) },
  { id: 'act5', type: 'signal_detected', description: '3 people from Datadog visited pricing page this week', company: 'Datadog', timestamp: hoursAgo(2) },
  { id: 'act6', type: 'campaign_health', description: 'Cold Outbound Batch 3 moved to Critical — open rate dropped to 15.3%', campaign: 'Cold Outbound Batch 3', timestamp: hoursAgo(3) },
  { id: 'act7', type: 'email_sent', description: 'Webinar Follow-Up Feb: Email 2 sent to 132 leads', campaign: 'Webinar Follow-Up Feb', timestamp: hoursAgo(8) },
  { id: 'act8', type: 'ae_notified', description: 'AE Jake Morrison notified about Nina Patel (Amplitude) with full warm context', leadName: 'Nina Patel', company: 'Amplitude', timestamp: hoursAgo(1) },
  { id: 'act9', type: 'lead_moved', description: 'Lisa Wang (GitLab) moved from Cold Outbound to Re-engagement', leadName: 'Lisa Wang', company: 'GitLab', timestamp: hoursAgo(10) },
  { id: 'act10', type: 'email_opened', description: 'Sarah Chen (Datadog) opened "Enterprise Security Features" email', leadName: 'Sarah Chen', company: 'Datadog', campaign: 'Enterprise ABM Q1', timestamp: hoursAgo(12) },
  { id: 'act11', type: 'signal_detected', description: 'Bombora intent surge: Twilio researching "DevOps automation" keywords', company: 'Twilio', timestamp: daysAgo(1) },
  { id: 'act12', type: 'agent_conversation', description: '5-min agent conversation with Emily Rodriguez (Figma) about API integrations', leadName: 'Emily Rodriguez', company: 'Figma', timestamp: daysAgo(1) },
]

export const hubspotLists: HubSpotList[] = [
  { id: 'hl1', name: 'All Active Contacts', leadCount: 2847, lastUpdated: daysAgo(0), type: 'Smart' },
  { id: 'hl2', name: 'MQLs - Last 30 Days', leadCount: 342, lastUpdated: daysAgo(0), type: 'Smart' },
  { id: 'hl3', name: 'Enterprise Targets Q1', leadCount: 156, lastUpdated: daysAgo(2), type: 'Static' },
  { id: 'hl4', name: 'Webinar Registrants Feb', leadCount: 234, lastUpdated: daysAgo(5), type: 'Static' },
  { id: 'hl5', name: 'Competitor Users Identified', leadCount: 89, lastUpdated: daysAgo(1), type: 'Smart' },
  { id: 'hl6', name: 'Demo Requests - Open', leadCount: 23, lastUpdated: daysAgo(0), type: 'Smart' },
  { id: 'hl7', name: 'Re-engagement Pool', leadCount: 567, lastUpdated: daysAgo(3), type: 'Smart' },
  { id: 'hl8', name: 'Event Attendees 2025', leadCount: 412, lastUpdated: daysAgo(14), type: 'Static' },
]

export const leadCaptures: LeadCapture[] = [
  { month: 'December 2025', forms: 87, agentConversations: 34, total: 121 },
  { month: 'January 2026', forms: 103, agentConversations: 52, total: 155 },
  { month: 'February 2026', forms: 94, agentConversations: 61, total: 155 },
]

export const healthMetrics = {
  activeLeads: { value: 826, trend: 5.2, campaigns: 6, sparkline: [680, 710, 735, 760, 780, 805, 826] },
  emailsSent: { value: 8644, trend: 12.1, sparkline: [5200, 5800, 6400, 7100, 7600, 8200, 8644] },
  meetingsBooked: { value: 42, trend: 16.7, delta: '+6 vs last period', sparkline: [22, 26, 28, 32, 36, 38, 42] },
  avgOpenRate: { value: 38.4, trend: 1.3, benchmark: 42, sparkline: [34.2, 35.8, 36.1, 37.0, 37.5, 38.0, 38.4] },
  pipelineGenerated: { value: 1085000, trend: 22.4, sparkline: [520000, 620000, 740000, 850000, 920000, 1010000, 1085000] },
  replyRate: { value: 6.8, trend: 0.4, benchmark: 10, sparkline: [5.2, 5.6, 5.9, 6.1, 6.3, 6.5, 6.8] },
}

export const funnelData = [
  { stage: 'Website Visitors', count: 24500, conversion: 3.4, benchmark: '2-5%', benchmarkMet: true },
  { stage: 'Leads Captured', count: 826, conversion: 31.2, benchmark: '25-35%', benchmarkMet: true },
  { stage: 'MQL', count: 258, conversion: 24.8, benchmark: '20-30%', benchmarkMet: true },
  { stage: 'SQL', count: 64, conversion: 51.6, benchmark: '40-60%', benchmarkMet: true },
  { stage: 'Opportunity', count: 33, conversion: 24.2, benchmark: '20-30%', benchmarkMet: true },
  { stage: 'Closed Won', count: 8, conversion: 0, benchmark: '', benchmarkMet: true },
]

export const performanceTrendData = Array.from({ length: 30 }, (_, i) => ({
  date: new Date(now.getTime() - (29 - i) * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  engagementScore: Math.round(55 + Math.random() * 25 + i * 0.3),
  meetingsBooked: Math.round(0.8 + Math.random() * 2.5 + i * 0.05),
  pipelineValue: Math.round((25000 + Math.random() * 15000 + i * 1200)),
  openRate: +(32 + Math.random() * 10 + i * 0.15).toFixed(1),
  clickRate: +(6 + Math.random() * 5 + i * 0.08).toFixed(1),
  replyRate: +(4 + Math.random() * 3 + i * 0.05).toFixed(1),
}))
