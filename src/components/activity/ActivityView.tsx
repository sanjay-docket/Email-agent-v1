'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { cn, relativeTime } from '@/lib/utils'
import { activityFeed, type ActivityType, type ActivityEvent } from '@/lib/mock-data'
import {
  Mail, MailOpen, MessageSquare, CalendarCheck, TrendingUp,
  Radio, Bot, AlertTriangle, ArrowRightLeft, BellRing
} from 'lucide-react'

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'emails', label: 'Emails' },
  { id: 'meetings', label: 'Meetings' },
  { id: 'signals', label: 'Signals' },
  { id: 'agent', label: 'Agent Actions' },
  { id: 'health', label: 'Campaign Health' },
] as const

type FilterTab = typeof FILTER_TABS[number]['id']

const activityConfig: Record<ActivityType, { icon: React.ElementType; color: string; bg: string }> = {
  email_sent: { icon: Mail, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  email_opened: { icon: MailOpen, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
  email_replied: { icon: MessageSquare, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  meeting_booked: { icon: CalendarCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
  lead_scored: { icon: TrendingUp, color: 'text-violet-400', bg: 'bg-violet-400/10' },
  signal_detected: { icon: Radio, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  agent_conversation: { icon: Bot, color: 'text-accent', bg: 'bg-accent/10' },
  campaign_health: { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-400/10' },
  lead_moved: { icon: ArrowRightLeft, color: 'text-slate-400', bg: 'bg-slate-400/10' },
  ae_notified: { icon: BellRing, color: 'text-violet-400', bg: 'bg-violet-400/10' },
}

const filterMapping: Record<FilterTab, ActivityType[]> = {
  all: [],
  emails: ['email_sent', 'email_opened', 'email_replied'],
  meetings: ['meeting_booked'],
  signals: ['signal_detected', 'lead_scored'],
  agent: ['agent_conversation', 'ae_notified', 'lead_moved'],
  health: ['campaign_health'],
}

function groupByDay(events: ActivityEvent[]): { label: string; events: ActivityEvent[] }[] {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const yesterday = new Date(today.getTime() - 86400000)

  const groups: Map<string, ActivityEvent[]> = new Map()

  for (const event of events) {
    const eventDate = new Date(event.timestamp.getFullYear(), event.timestamp.getMonth(), event.timestamp.getDate())
    let label: string
    if (eventDate.getTime() >= today.getTime()) {
      label = 'Today'
    } else if (eventDate.getTime() >= yesterday.getTime()) {
      label = 'Yesterday'
    } else {
      label = eventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
    }
    if (!groups.has(label)) groups.set(label, [])
    groups.get(label)!.push(event)
  }

  return Array.from(groups.entries()).map(([label, events]) => ({ label, events }))
}

function highlightNames(text: string): string {
  return text
    .replace(/([A-Z][a-z]+ [A-Z][a-z]+)/g, '<strong class="text-white/80 font-medium">$1</strong>')
    .replace(/\(([^)]+)\)/g, '(<span class="text-white/50">$1</span>)')
}

function ActivityItem({ event }: { event: ActivityEvent }) {
  const config = activityConfig[event.type]
  const Icon = config.icon

  return (
    <div className="flex gap-3 group">
      {/* Timeline line + icon */}
      <div className="flex flex-col items-center">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', config.bg)}>
          <Icon className={cn('w-4 h-4', config.color)} />
        </div>
        <div className="w-px flex-1 bg-white/[0.06] mt-1" />
      </div>

      {/* Content */}
      <div className="pb-6 min-w-0 flex-1">
        <p
          className="text-[13px] text-white/60 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: highlightNames(event.description) }}
        />
        <div className="flex items-center gap-3 mt-1.5 flex-wrap">
          <span className="text-[11px] text-white/25">{relativeTime(event.timestamp)}</span>
          {event.campaign && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-200 text-white/40 border border-white/[0.04]">
              {event.campaign}
            </span>
          )}
          {event.detail && (
            <span className="text-[11px] text-white/30">{event.detail}</span>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ActivityView() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all')

  const filtered = activeFilter === 'all'
    ? activityFeed
    : activityFeed.filter(e => filterMapping[activeFilter].includes(e.type))

  const sortedEvents = [...filtered].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  const grouped = groupByDay(sortedEvents)

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="h-12 px-6 flex items-center justify-between border-b border-white/[0.06] bg-surface-50/50 shrink-0">
        <div className="flex items-center gap-3">
          <h1 className="text-sm font-semibold text-white/80">Live Activity</h1>
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-400/10">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-medium">Live</span>
          </div>
        </div>
        <span className="text-[11px] text-white/25">{filtered.length} events</span>
      </header>

      {/* Filter pills */}
      <div className="px-6 py-3 flex items-center gap-1.5 border-b border-white/[0.04] shrink-0">
        {FILTER_TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={cn(
              'px-3 py-1.5 rounded-lg text-[12px] font-medium transition-all',
              activeFilter === tab.id
                ? 'bg-accent text-white'
                : 'text-white/40 hover:text-white/60 hover:bg-white/[0.04]'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Activity Feed */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-6">
          <motion.div {...fadeUp} className="space-y-6">
            {grouped.map(group => (
              <div key={group.label}>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-[12px] font-semibold text-white/30 uppercase tracking-wider">{group.label}</h2>
                  <div className="flex-1 h-px bg-white/[0.06]" />
                  <span className="text-[10px] text-white/20">{group.events.length} events</span>
                </div>
                <div className="space-y-0">
                  {group.events.map(event => (
                    <ActivityItem key={event.id} event={event} />
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm text-white/30">No activity events match this filter</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
