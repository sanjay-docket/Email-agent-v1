'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import { cn, formatNumber, formatCurrency, formatPercent } from '@/lib/utils'
import type { Campaign, CampaignHealth, CampaignType } from '@/lib/mock-data'
import {
  Search, Users, Mail, Eye, MessageSquare, CalendarCheck,
  DollarSign, TrendingUp, TrendingDown, ChevronDown, ChevronUp,
  MousePointerClick
} from 'lucide-react'

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

const HEALTH_FILTERS = ['All', 'Healthy', 'Attention', 'Critical'] as const
const TYPE_FILTERS = ['All', 'nurture', 'cold-outbound', 'event-followup', 're-engagement', 'post-conversation', 'agentic-nurture'] as const

const healthConfig: Record<CampaignHealth, { dot: string; label: string; bg: string; border: string }> = {
  healthy: { dot: 'bg-emerald-400', label: 'Healthy', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
  attention: { dot: 'bg-amber-400', label: 'Needs Attention', bg: 'bg-amber-400/10', border: 'border-amber-400/20' },
  critical: { dot: 'bg-red-400', label: 'Critical', bg: 'bg-red-400/10', border: 'border-red-400/20' },
}

const typeLabels: Record<CampaignType, string> = {
  'nurture': 'Nurture',
  'cold-outbound': 'Cold Outbound',
  'event-followup': 'Event Follow-up',
  're-engagement': 'Re-engagement',
  'post-conversation': 'Post-Conversation',
  'agentic-nurture': 'Agentic Nurture',
}

function MetricPill({ icon: Icon, label, value, trend }: { icon: React.ElementType; label: string; value: string; trend?: number }) {
  return (
    <div className="flex flex-col items-center gap-1 py-2 px-3 rounded-lg bg-surface-200/50 min-w-0">
      <Icon className="w-3.5 h-3.5 text-white/25" />
      <span className="text-[13px] font-semibold text-white">{value}</span>
      <span className="text-[10px] text-white/30">{label}</span>
      {trend !== undefined && (
        <span className={cn('text-[10px] font-medium', trend >= 0 ? 'text-emerald-400' : 'text-red-400')}>
          {trend >= 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
  )
}

function CampaignCard({ campaign }: { campaign: Campaign }) {
  const [expanded, setExpanded] = useState(false)
  const hc = healthConfig[campaign.health]

  return (
    <div className={cn(
      'rounded-xl bg-surface-100 border transition-all',
      campaign.health === 'critical' ? 'border-red-400/15' : 'border-white/[0.06]',
      'hover:border-white/[0.12]'
    )}>
      {/* Card Header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold text-white truncate">{campaign.name}</h3>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-accent/10 text-accent/80">
                {typeLabels[campaign.type]}
              </span>
              <span className={cn('flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium', hc.bg)}>
                <span className={cn('w-1.5 h-1.5 rounded-full', hc.dot)} />
                {hc.label}
              </span>
            </div>
          </div>
          <div className="text-right shrink-0 ml-4">
            <p className="text-lg font-bold text-white">{formatCurrency(campaign.pipeline)}</p>
            <p className="text-[10px] text-white/30">pipeline</p>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-5 gap-2">
          <MetricPill icon={Users} label="Leads" value={campaign.activeLeads.toString()} />
          <MetricPill icon={Mail} label="Sent" value={formatNumber(campaign.emailsSent)} />
          <MetricPill icon={Eye} label="Open Rate" value={formatPercent(campaign.openRate)} trend={campaign.openRateTrend} />
          <MetricPill icon={MessageSquare} label="Reply Rate" value={formatPercent(campaign.replyRate)} trend={campaign.replyRateTrend} />
          <MetricPill icon={CalendarCheck} label="Meetings" value={campaign.meetingsBooked.toString()} />
        </div>

        {/* Email sequence summary + expand */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-between mt-4 pt-3 border-t border-white/[0.04] text-[12px] text-white/40 hover:text-white/60 transition-colors"
        >
          <span>{campaign.emails.length}-step email sequence</span>
          {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Expanded Detail */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-white/[0.04]">
              <div className="pt-4">
                <h4 className="text-[12px] font-semibold text-white/50 uppercase tracking-wider mb-3">Email Sequence</h4>
                <div className="space-y-2">
                  {campaign.emails.map(email => (
                    <div key={email.id} className="p-3 rounded-lg bg-surface-200/50 border border-white/[0.04]">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-5 h-5 rounded-full bg-accent/10 flex items-center justify-center text-[10px] text-accent font-semibold shrink-0">
                            {email.position}
                          </span>
                          <span className="text-[13px] text-white/80 font-medium truncate">{email.subject}</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-6 gap-3 text-center">
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{email.sent}</p>
                          <p className="text-[9px] text-white/25">Sent</p>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{email.opened}</p>
                          <p className="text-[9px] text-white/25">Opened</p>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{email.clicked}</p>
                          <p className="text-[9px] text-white/25">Clicked</p>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{email.replied}</p>
                          <p className="text-[9px] text-white/25">Replied</p>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{formatPercent(email.openRate)}</p>
                          <p className="text-[9px] text-white/25">Open %</p>
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-white/70">{email.ctaClicks}</p>
                          <p className="text-[9px] text-white/25">CTA Clicks</p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-1.5 text-[10px] text-white/25">
                        <MousePointerClick className="w-3 h-3" />
                        CTA: {email.cta}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function CampaignsView() {
  const campaigns = useStore(s => s.campaigns)
  const [search, setSearch] = useState('')
  const [healthFilter, setHealthFilter] = useState<typeof HEALTH_FILTERS[number]>('All')
  const [typeFilter, setTypeFilter] = useState<typeof TYPE_FILTERS[number]>('All')

  const filtered = campaigns.filter(c => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false
    if (healthFilter !== 'All' && c.health !== healthFilter.toLowerCase()) return false
    if (typeFilter !== 'All' && c.type !== typeFilter) return false
    return true
  })

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="h-12 px-6 flex items-center justify-between border-b border-white/[0.06] bg-surface-50/50 shrink-0">
        <h1 className="text-sm font-semibold text-white/80">Manage Campaigns</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search campaigns..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-surface-200 text-[12px] text-white/70 placeholder:text-white/25 border border-white/[0.06] focus:outline-none focus:border-accent/30 w-48 transition-colors"
            />
          </div>
          <div className="flex items-center gap-1 bg-surface-200 rounded-lg p-0.5">
            {HEALTH_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => setHealthFilter(f)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-medium transition-all',
                  healthFilter === f ? 'bg-accent text-white' : 'text-white/40 hover:text-white/60'
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Campaign Grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <motion.div {...fadeUp} className="grid grid-cols-1 xl:grid-cols-2 gap-4">
            {filtered.map(campaign => (
              <CampaignCard key={campaign.id} campaign={campaign} />
            ))}
          </motion.div>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm text-white/30">No campaigns match your filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
