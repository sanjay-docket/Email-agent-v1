'use client'
import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import { cn, getScoreBadge } from '@/lib/utils'
import {
  Upload, Link, UserPlus, Zap, Bot, Send, Check, Loader2,
  AlertCircle, AlertTriangle, Lightbulb, ArrowRight, Rocket,
  Trash2, Mail, Clock, Target, Users, TrendingUp, Sparkles,
  ChevronDown, ChevronRight, Plus, X, Search, Pencil
} from 'lucide-react'

const AGENT_NAME = 'Nexus'
const delay = (ms: number) => new Promise(r => setTimeout(r, ms))

const fadeUp = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35 } }

interface ThinkingStep {
  label: string
  status: 'done' | 'running' | 'pending'
}

interface Recommendation {
  id: string
  severity: 'critical' | 'warning' | 'opportunity'
  title: string
  description: string
  metric?: string
  metricTrend?: string
  actionLabel: string
}

interface ActionItem {
  id: string
  label: string
  variant: 'primary' | 'secondary'
}

interface WarmLead {
  name: string
  company: string
  title: string
  score: number
  warmContext: string
  signals: string[]
}

interface ConvBlock {
  id: string
  type: string
  content?: string
  label?: string
  title?: string
  subtitle?: string
  steps?: ThinkingStep[]
  campaignName?: string
  fixes?: { title: string; description: string; impact: string }[]
  campaign?: {
    name: string
    type: string
    totalLeads: number
    cadence: string
    estimatedImpact: string
    leads: { name: string; company: string; score: number }[]
    emails: { position: number; subject: string; sendDay: string; cta: string }[]
  }
  icon?: 'success' | 'info'
  actions?: ActionItem[]
  question?: string
  options?: { id: string; label: string; description?: string; meta?: string }[]
  optionFlow?: string
  warmLeads?: WarmLead[]
  contextSummary?: { label: string; value: string }[]
  status?: string
  timestamp: Date
}

function formatMarkdown(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-medium">$1</strong>')
    .replace(/\n/g, '<br/>')
    .replace(/✅/g, '<span class="text-emerald-400">✅</span>')
    .replace(/• /g, '<span class="text-white/20 mr-1.5">•</span> ')
    .replace(/→ /g, '<span class="text-emerald-400 mr-1">→</span> ')
}

const RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'fix-cold-outbound',
    severity: 'critical',
    title: 'Cold Outbound Batch 3 is underperforming',
    description: 'Open rate dropped to 15.3%. I\'ve identified 3 fixes that could recover performance.',
    metric: '15.3% open rate',
    metricTrend: '-8.7%',
    actionLabel: 'Apply fixes',
  },
  {
    id: 'refresh-competitor',
    severity: 'warning',
    title: '89 leads need subject line refresh',
    description: 'Competitor Displacement is showing engagement but stalling. New variants ready.',
    metric: '28.5% open rate',
    metricTrend: '-5.2%',
    actionLabel: 'Refresh campaign',
  },
  {
    id: 'create-campaign',
    severity: 'opportunity',
    title: '34 high-intent leads detected',
    description: 'Leads from Datadog, Cloudflare, and Stripe showing strong buying signals. Ready for outreach.',
    metric: '5 accounts',
    metricTrend: '+12 signals',
    actionLabel: 'Create campaign',
  },
]

// ──────────────── Sub-components ────────────────

function PageHeader() {
  return (
    <header className="h-12 px-6 flex items-center justify-between border-b border-white/[0.06] bg-surface-50/50 shrink-0">
      <h1 className="text-sm font-semibold text-white/80">Email Agent</h1>
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/10">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-[10px] text-emerald-400 font-medium">{AGENT_NAME} Active</span>
      </div>
    </header>
  )
}

function DataSourceCard({ icon: Icon, iconColor, label, description, onClick, disabled }: {
  icon: React.ElementType; iconColor: string; label: string; description: string; onClick: () => void; disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex flex-col items-center gap-2.5 p-5 rounded-xl bg-surface-100 border border-white/[0.06] transition-all text-center flex-1',
        disabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-white/[0.12] hover:bg-surface-200 group'
      )}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/[0.04] group-hover:bg-white/[0.06] transition-colors">
        <Icon className={cn('w-5 h-5', iconColor)} />
      </div>
      <div>
        <p className="text-[13px] font-medium text-white/70 group-hover:text-white/90 transition-colors">{label}</p>
        <p className="text-[11px] text-white/30 mt-0.5">{description}</p>
      </div>
    </button>
  )
}

function RecommendationCard({ rec, onAction, acted, disabled }: {
  rec: Recommendation; onAction: () => void; acted: boolean; disabled?: boolean
}) {
  const configs = {
    critical: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20', label: 'Critical' },
    warning: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20', label: 'Needs Attention' },
    opportunity: { icon: Lightbulb, color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/20', label: 'Opportunity' },
  }
  const config = configs[rec.severity]
  const Icon = config.icon

  if (acted) {
    return (
      <div className="p-4 rounded-xl bg-surface-100/50 border border-white/[0.03]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-400/10 flex items-center justify-center">
            <Check className="w-4 h-4 text-emerald-400/60" />
          </div>
          <p className="text-[13px] text-white/30 line-through">{rec.title}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn(
      'p-4 rounded-xl bg-surface-100 border transition-all',
      disabled ? 'opacity-50 pointer-events-none' : 'group',
      config.border
    )}>
      <div className="flex items-start gap-3">
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', config.bg)}>
          <Icon className={cn('w-4 h-4', config.color)} />
        </div>
        <div className="flex-1 min-w-0">
          <span className={cn('text-[10px] font-medium uppercase tracking-wider', config.color)}>{config.label}</span>
          <h4 className="text-[14px] font-medium text-white/80 leading-snug mt-0.5">{rec.title}</h4>
          <p className="text-[12px] text-white/40 mt-1">{rec.description}</p>
          {rec.metric && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-[12px] text-white/30">{rec.metric}</span>
              {rec.metricTrend && (
                <span className={cn('text-[11px] font-medium', rec.metricTrend.startsWith('-') ? 'text-red-400' : 'text-emerald-400')}>
                  {rec.metricTrend}
                </span>
              )}
            </div>
          )}
        </div>
        <button
          onClick={onAction}
          disabled={disabled}
          className={cn(
            'shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium border transition-all',
            disabled
              ? 'opacity-40 cursor-not-allowed border-white/[0.06] text-white/30'
              : 'bg-white/[0.04] hover:bg-accent/10 border-white/[0.08] hover:border-accent/30 text-white/60 hover:text-accent'
          )}
        >
          {rec.actionLabel}
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

function ThinkingBlock({ block }: { block: ConvBlock }) {
  return (
    <motion.div {...fadeUp} className="py-8">
      <div className="flex flex-col items-center text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-surface-300 flex items-center justify-center mb-4">
          <Sparkles className="w-5 h-5 text-accent" />
        </div>
        <h3 className="text-[15px] font-semibold text-white">{block.title}</h3>
        <p className="text-[13px] text-white/40 mt-1">{block.subtitle}</p>
      </div>
      <div className="max-w-sm mx-auto space-y-3">
        {block.steps?.map((step, i) => (
          <div key={i} className="flex items-center gap-3">
            {step.status === 'done' && (
              <div className="w-5 h-5 rounded-full bg-emerald-400/20 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3 text-emerald-400" />
              </div>
            )}
            {step.status === 'running' && (
              <Loader2 className="w-5 h-5 text-accent animate-spin shrink-0" />
            )}
            {step.status === 'pending' && (
              <div className="w-5 h-5 rounded-full border-2 border-white/10 shrink-0" />
            )}
            <span className={cn(
              'text-[13px]',
              step.status === 'done' ? 'text-white/60' :
              step.status === 'running' ? 'text-white/80' : 'text-white/25'
            )}>
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

function AgentTextBlock({ content }: { content: string }) {
  return (
    <motion.div {...fadeUp} className="flex gap-3">
      <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
        <Bot className="w-3.5 h-3.5 text-accent" />
      </div>
      <div className="flex-1 min-w-0 text-[14px] leading-relaxed text-white/70">
        <div dangerouslySetInnerHTML={{ __html: formatMarkdown(content) }} />
      </div>
    </motion.div>
  )
}

function UserActionBlock({ label }: { label: string }) {
  return (
    <motion.div {...fadeUp} className="flex justify-end">
      <div className="px-4 py-2.5 rounded-2xl bg-accent/10 border border-accent/15 text-[13px] text-white/70 font-medium max-w-[70%]">
        {label}
      </div>
    </motion.div>
  )
}

function FixesPreviewBlock({ block, onApply, onCancel }: {
  block: ConvBlock; onApply: () => void; onCancel: () => void
}) {
  if (block.status === 'applied' || block.status === 'cancelled') return null

  return (
    <motion.div {...fadeUp}>
      <div className="flex gap-3">
        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
          <Bot className="w-3.5 h-3.5 text-accent" />
        </div>
        <div className="flex-1">
          <p className="text-[14px] text-white/70 mb-3">
            Here&apos;s what I&apos;ll fix in <strong className="text-white font-medium">{block.campaignName}</strong>:
          </p>
          <div className="space-y-2">
            {block.fixes?.map((fix, i) => (
              <div key={i} className="p-3 rounded-xl bg-surface-200 border border-white/[0.04]">
                <div className="flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[11px] font-bold text-accent">{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-white/80">{fix.title}</p>
                    <p className="text-[12px] text-white/40 mt-0.5">{fix.description}</p>
                    <p className="text-[12px] text-emerald-400 mt-1 font-medium">→ {fix.impact}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={onCancel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] text-white/40 text-[13px] font-medium hover:bg-white/[0.03] transition-all"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
            <button
              onClick={onApply}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white text-[13px] font-medium hover:bg-accent-hover transition-all shadow-lg shadow-accent/20"
            >
              <Rocket className="w-3.5 h-3.5" /> Apply All Fixes
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function LeadMultiSelect({ allLeads, selected, onToggle, onRemove }: {
  allLeads: { name: string; company: string; score: number }[]
  selected: Set<string>
  onToggle: (name: string) => void
  onRemove: (name: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filtered = allLeads.filter(l =>
    l.name.toLowerCase().includes(search.toLowerCase()) ||
    l.company.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-[12px] transition-all',
          open ? 'border-accent/40 bg-surface-300' : 'border-white/[0.06] bg-surface-300/50 hover:border-white/[0.12]'
        )}
      >
        <Users className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        <span className="flex-1 text-white/60">{selected.size} lead{selected.size !== 1 ? 's' : ''} selected</span>
        <ChevronDown className={cn('w-3.5 h-3.5 text-white/25 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1.5 bg-surface-100 border border-white/[0.08] rounded-xl shadow-2xl shadow-black/40 overflow-hidden">
          <div className="p-2 border-b border-white/[0.06]">
            <div className="flex items-center gap-2 bg-surface-200 rounded-lg px-2.5 py-1.5">
              <Search className="w-3.5 h-3.5 text-white/25 shrink-0" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search leads..."
                className="flex-1 bg-transparent text-[12px] text-white/80 placeholder:text-white/25 outline-none"
                autoFocus
              />
              {search && (
                <button onClick={() => setSearch('')} className="p-0.5 rounded hover:bg-white/[0.06]">
                  <X className="w-3 h-3 text-white/30" />
                </button>
              )}
            </div>
          </div>
          <div className="max-h-[200px] overflow-y-auto p-1.5">
            {filtered.length === 0 && (
              <p className="text-[11px] text-white/25 text-center py-3">No leads found</p>
            )}
            {filtered.map(lead => {
              const isSelected = selected.has(lead.name)
              const badge = getScoreBadge(lead.score)
              return (
                <button
                  key={lead.name}
                  onClick={() => onToggle(lead.name)}
                  className={cn(
                    'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all',
                    isSelected ? 'bg-accent/10' : 'hover:bg-white/[0.03]'
                  )}
                >
                  <div className={cn(
                    'w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-all',
                    isSelected ? 'bg-accent border-accent' : 'border-white/20'
                  )}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-white/70 truncate">{lead.name}</p>
                    <p className="text-[10px] text-white/30 truncate">{lead.company}</p>
                  </div>
                  <span className={cn('px-1.5 py-0.5 rounded text-[8px] font-medium border shrink-0', badge.color)}>{lead.score}</span>
                </button>
              )
            })}
          </div>
          <div className="p-2 border-t border-white/[0.06] flex items-center justify-between">
            <span className="text-[10px] text-white/25">{filtered.length} leads available</span>
            <button onClick={() => setOpen(false)} className="text-[11px] text-accent font-medium hover:text-accent-hover">Done</button>
          </div>
        </div>
      )}

      {selected.size > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {allLeads.filter(l => selected.has(l.name)).map(lead => (
            <span key={lead.name} className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md bg-accent/10 border border-accent/15 text-[10px] text-accent font-medium">
              {lead.name}
              <button onClick={() => onRemove(lead.name)} className="p-0.5 rounded hover:bg-accent/20 transition-colors">
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function CampaignPreviewBlock({ block, onLaunch, onDiscard }: {
  block: ConvBlock; onLaunch: () => void; onDiscard: () => void
}) {
  const { leads: storeLeads } = useStore()
  const campaign = block.campaign

  // All hooks must run before any conditional return (Rules of Hooks)
  const [campaignName, setCampaignName] = useState(campaign?.name ?? '')
  const [emails, setEmails] = useState(() => campaign?.emails?.map(e => ({ ...e })) ?? [])
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(() => new Set(campaign?.leads?.map(l => l.name) ?? []))
  const [emailsOpen, setEmailsOpen] = useState(true)
  const [editingName, setEditingName] = useState(false)

  if (!campaign || block.status === 'launched' || block.status === 'discarded') return null

  const allLeads = storeLeads.map(l => ({ name: l.name, company: l.company, score: l.score }))

  const toggleLead = (name: string) => {
    setSelectedLeads(prev => {
      const next = new Set(prev)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  const removeLead = (name: string) => {
    setSelectedLeads(prev => {
      const next = new Set(prev)
      next.delete(name)
      return next
    })
  }

  const updateEmail = (index: number, field: keyof typeof emails[0], value: string | number) => {
    setEmails(prev => prev.map((e, i) => i === index ? { ...e, [field]: value } : e))
  }

  const removeEmail = (index: number) => {
    setEmails(prev => prev.filter((_, i) => i !== index).map((e, i) => ({ ...e, position: i + 1 })))
  }

  const addEmail = () => {
    const lastDay = emails.length > 0 ? parseInt(emails[emails.length - 1].sendDay.replace(/\D/g, '') || '0') : 0
    setEmails(prev => [...prev, {
      position: prev.length + 1,
      subject: 'Follow-up for {company}',
      sendDay: `Day ${lastDay + 3}`,
      cta: 'Book a call',
    }])
  }

  return (
    <motion.div {...fadeUp} className="space-y-3 ml-10">
      {/* Header */}
      <div className="p-4 rounded-xl bg-accent/5 border border-accent/15">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-accent" />
          <span className="text-[11px] font-semibold text-accent uppercase tracking-wider">Campaign Preview</span>
          <span className="text-[10px] text-accent/40 ml-auto">Click any field to edit</span>
        </div>

        {editingName ? (
          <input
            value={campaignName}
            onChange={e => setCampaignName(e.target.value)}
            onBlur={() => setEditingName(false)}
            onKeyDown={e => e.key === 'Enter' && setEditingName(false)}
            className="w-full text-[16px] font-semibold text-white/90 bg-surface-300/50 rounded-lg px-3 py-1.5 border border-accent/30 outline-none"
            autoFocus
          />
        ) : (
          <button onClick={() => setEditingName(true)} className="flex items-center gap-2 group text-left w-full">
            <h3 className="text-[16px] font-semibold text-white/90">{campaignName}</h3>
            <Pencil className="w-3 h-3 text-white/15 group-hover:text-accent/50 transition-colors" />
          </button>
        )}

        <div className="grid grid-cols-3 gap-3 mt-3">
          <div className="p-2.5 rounded-lg bg-surface-300/50 border border-white/[0.04]">
            <p className="text-[9px] text-white/25 uppercase tracking-wide">Type</p>
            <p className="text-[12px] text-white/60 font-medium mt-0.5">{campaign.type}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface-300/50 border border-white/[0.04]">
            <p className="text-[9px] text-white/25 uppercase tracking-wide">Leads</p>
            <p className="text-[12px] text-white/60 font-medium mt-0.5">{selectedLeads.size} selected</p>
          </div>
          <div className="p-2.5 rounded-lg bg-surface-300/50 border border-white/[0.04]">
            <p className="text-[9px] text-white/25 uppercase tracking-wide">Emails</p>
            <p className="text-[12px] text-white/60 font-medium mt-0.5">{emails.length} in sequence</p>
          </div>
        </div>
      </div>

      {/* Lead Selector */}
      <div className="p-4 rounded-xl bg-surface-200 border border-white/[0.04]">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[11px] font-semibold text-white/50">Recipients</span>
          <span className="text-[10px] text-white/20 ml-auto">{selectedLeads.size} of {allLeads.length} leads</span>
        </div>
        <LeadMultiSelect
          allLeads={allLeads}
          selected={selectedLeads}
          onToggle={toggleLead}
          onRemove={removeLead}
        />
      </div>

      {/* Email Sequence Editor */}
      <div className="p-4 rounded-xl bg-surface-200 border border-white/[0.04]">
        <div className="flex items-center gap-2 mb-3">
          <button onClick={() => setEmailsOpen(!emailsOpen)} className="flex items-center gap-2 flex-1">
            <Mail className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-semibold text-white/50">Email Sequence</span>
            {emailsOpen ? <ChevronDown className="w-3 h-3 text-white/15" /> : <ChevronRight className="w-3 h-3 text-white/15" />}
          </button>
          {emailsOpen && (
            <button
              onClick={addEmail}
              className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-accent/70 hover:text-accent hover:bg-accent/10 border border-accent/15 transition-all"
            >
              <Plus className="w-3 h-3" /> Add email
            </button>
          )}
        </div>
        {emailsOpen && (
          <div className="space-y-2.5">
            {emails.map((email, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-surface-300 border border-white/[0.06] space-y-2">
                <div className="flex items-start gap-2">
                  <div className="w-5 h-5 rounded-full bg-accent/10 flex items-center justify-center text-[9px] font-bold text-accent shrink-0 mt-1">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <label className="text-[9px] text-white/20 uppercase tracking-wider">Subject</label>
                    <input
                      value={email.subject}
                      onChange={e => updateEmail(idx, 'subject', e.target.value)}
                      className="w-full bg-surface-200 rounded-md px-2.5 py-1.5 text-[12px] text-white/80 border border-white/[0.06] focus:border-accent/30 outline-none mt-0.5 transition-colors"
                    />
                  </div>
                  {emails.length > 1 && (
                    <button
                      onClick={() => removeEmail(idx)}
                      className="p-1 rounded-md hover:bg-red-400/10 text-white/15 hover:text-red-400 transition-all shrink-0 mt-1"
                      title="Remove email"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 ml-7">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-white/20" />
                    <label className="text-[9px] text-white/20">Send</label>
                    <select
                      value={email.sendDay}
                      onChange={e => updateEmail(idx, 'sendDay', e.target.value)}
                      className="bg-surface-200 rounded-md px-2 py-1 text-[11px] text-white/60 border border-white/[0.06] focus:border-accent/30 outline-none appearance-none cursor-pointer pr-5 transition-colors"
                      style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: 'right 4px center', backgroundRepeat: 'no-repeat', backgroundSize: '16px' }}
                    >
                      {Array.from({ length: 30 }, (_, i) => i + 1).map(d => (
                        <option key={d} value={`Day ${d}`}>Day {d}</option>
                      ))}
                      {['Week 1', 'Week 2', 'Week 3', 'Week 4'].map(w => (
                        <option key={w} value={w}>{w}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3 h-3 text-accent/40" />
                    <label className="text-[9px] text-white/20">CTA</label>
                    <input
                      value={email.cta}
                      onChange={e => updateEmail(idx, 'cta', e.target.value)}
                      className="bg-surface-200 rounded-md px-2 py-1 text-[11px] text-white/60 border border-white/[0.06] focus:border-accent/30 outline-none w-28 transition-colors"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Impact */}
      <div className="p-3 rounded-xl bg-emerald-400/5 border border-emerald-400/10">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] font-semibold text-emerald-400/80">Estimated Impact</span>
        </div>
        <p className="text-[12px] text-white/50">{campaign.estimatedImpact}</p>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={onDiscard}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-white/[0.08] text-white/40 text-[13px] font-medium hover:bg-white/[0.03] transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" /> Discard
        </button>
        <button
          onClick={onLaunch}
          disabled={selectedLeads.size === 0 || emails.length === 0}
          className={cn(
            'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-medium transition-all',
            selectedLeads.size === 0 || emails.length === 0
              ? 'bg-surface-300 text-white/20 cursor-not-allowed'
              : 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg shadow-emerald-500/20'
          )}
        >
          <Rocket className="w-3.5 h-3.5" />
          Launch Campaign ({selectedLeads.size} leads, {emails.length} emails)
        </button>
      </div>
    </motion.div>
  )
}

function ResultBlock({ block }: { block: ConvBlock }) {
  return (
    <motion.div {...fadeUp} className="flex gap-3">
      <div className={cn(
        'w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5',
        block.icon === 'success' ? 'bg-emerald-400/20' : 'bg-accent/20'
      )}>
        {block.icon === 'success'
          ? <Check className="w-3.5 h-3.5 text-emerald-400" />
          : <Bot className="w-3.5 h-3.5 text-accent" />}
      </div>
      <div className="flex-1 text-[14px] leading-relaxed text-white/70">
        <div dangerouslySetInnerHTML={{ __html: formatMarkdown(block.content || '') }} />
      </div>
    </motion.div>
  )
}

function NextActionsBlock({ block, onAction }: { block: ConvBlock; onAction: (id: string) => void }) {
  return (
    <motion.div {...fadeUp} transition={{ delay: 0.15 }}>
      <p className="text-[12px] text-white/25 font-medium mb-2.5">What&apos;s next?</p>
      <div className="flex flex-wrap gap-2">
        {block.actions?.map(action => (
          <button
            key={action.id}
            onClick={() => onAction(action.id)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all',
              action.variant === 'primary'
                ? 'bg-accent/10 border border-accent/20 text-accent hover:bg-accent/15'
                : 'bg-surface-200 border border-white/[0.06] text-white/50 hover:text-white/70 hover:bg-surface-300'
            )}
          >
            {action.label}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>
    </motion.div>
  )
}

function LeadContextCard({ lead }: { lead: WarmLead }) {
  const badge = getScoreBadge(lead.score)
  return (
    <div className="p-3.5 rounded-xl bg-surface-200 border border-white/[0.04]">
      <div className="flex items-center gap-2.5 mb-2">
        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-[11px] font-semibold text-accent shrink-0">
          {lead.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-medium text-white/80">{lead.name}</p>
          <p className="text-[11px] text-white/35">{lead.title} at {lead.company}</p>
        </div>
        <span className="text-[11px] font-semibold text-white/50">{lead.score}</span>
        <span className={cn('px-1.5 py-0.5 rounded text-[9px] font-medium border', badge.color)}>{badge.label}</span>
      </div>
      <p className="text-[12px] text-white/50 leading-relaxed mb-2">{lead.warmContext}</p>
      <div className="flex flex-wrap gap-1.5">
        {lead.signals.slice(0, 3).map((signal, i) => (
          <span key={i} className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[10px] text-white/35">{signal}</span>
        ))}
      </div>
    </div>
  )
}

function LeadContextPreviewBlock({ block }: { block: ConvBlock }) {
  return (
    <motion.div {...fadeUp}>
      <div className="flex gap-3 mb-3">
        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
          <Bot className="w-3.5 h-3.5 text-accent" />
        </div>
        <div className="flex-1">
          <p className="text-[14px] text-white/70">{block.content}</p>
        </div>
      </div>
      {block.contextSummary && (
        <div className="ml-10 grid grid-cols-3 gap-2 mb-3">
          {block.contextSummary.map((stat, i) => (
            <div key={i} className="p-2.5 rounded-lg bg-surface-300/50 border border-white/[0.04]">
              <p className="text-[9px] text-white/25 uppercase tracking-wide">{stat.label}</p>
              <p className="text-[14px] text-white/70 font-semibold mt-0.5">{stat.value}</p>
            </div>
          ))}
        </div>
      )}
      <div className="ml-10 space-y-2">
        {block.warmLeads?.map((lead, i) => (
          <LeadContextCard key={i} lead={lead} />
        ))}
        {block.campaign?.totalLeads && block.warmLeads && block.campaign.totalLeads > block.warmLeads.length && (
          <p className="text-[11px] text-white/25 text-center pt-1">+{block.campaign.totalLeads - block.warmLeads.length} more leads in this segment</p>
        )}
      </div>
    </motion.div>
  )
}

function OptionsBlock({ block, onSelect }: { block: ConvBlock; onSelect: (id: string, label: string) => void }) {
  if (block.status === 'selected') return null

  return (
    <motion.div {...fadeUp}>
      <div className="flex gap-3 mb-3">
        <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
          <Bot className="w-3.5 h-3.5 text-accent" />
        </div>
        <p className="text-[14px] text-white/70 pt-1">{block.question}</p>
      </div>
      <div className={cn('ml-10 grid gap-2', (block.options?.length || 0) > 3 ? 'grid-cols-2' : 'grid-cols-1')}>
        {block.options?.map(opt => (
          <button
            key={opt.id}
            onClick={() => onSelect(opt.id, opt.label)}
            className="p-3.5 rounded-xl bg-surface-200 border border-white/[0.06] hover:border-accent/30 hover:bg-surface-300 text-left transition-all group"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-white/70 group-hover:text-white/90">{opt.label}</p>
              {opt.meta && <span className="text-[10px] text-accent/60 font-medium shrink-0">{opt.meta}</span>}
            </div>
            {opt.description && <p className="text-[11px] text-white/30 mt-0.5">{opt.description}</p>}
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ──────────────── Main Component ────────────────

export default function EmailAgentView() {
  const { setCsvModalOpen, setHubspotModalOpen, setLeadCaptureModalOpen, importEvent, setImportEvent } = useStore()

  const [blocks, setBlocks] = useState<ConvBlock[]>([])
  const blocksRef = useRef<ConvBlock[]>([])
  const [input, setInput] = useState('')
  const [actedRecs, setActedRecs] = useState<Set<string>>(new Set())
  const [isProcessing, setIsProcessing] = useState(false)
  const processingRef = useRef(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const addBlock = useCallback((block: ConvBlock) => {
    blocksRef.current = [...blocksRef.current, block]
    setBlocks([...blocksRef.current])
  }, [])

  const updateBlock = useCallback((id: string, updates: Partial<ConvBlock>) => {
    blocksRef.current = blocksRef.current.map(b => b.id === id ? { ...b, ...updates } : b)
    setBlocks([...blocksRef.current])
  }, [])

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }, [blocks])

  const runThinking = useCallback(async (title: string, subtitle: string, stepLabels: string[]) => {
    const id = `think-${Date.now()}-${Math.random().toString(36).slice(2)}`
    const steps: ThinkingStep[] = stepLabels.map(label => ({ label, status: 'pending' }))

    blocksRef.current = [...blocksRef.current, { id, type: 'thinking', title, subtitle, steps, timestamp: new Date() }]
    setBlocks([...blocksRef.current])

    for (let i = 0; i < stepLabels.length; i++) {
      blocksRef.current = blocksRef.current.map(b => {
        if (b.id !== id || !b.steps) return b
        const s = [...b.steps]
        s[i] = { ...s[i], status: 'running' }
        return { ...b, steps: s }
      })
      setBlocks([...blocksRef.current])

      await delay(550 + Math.random() * 650)

      blocksRef.current = blocksRef.current.map(b => {
        if (b.id !== id || !b.steps) return b
        const s = [...b.steps]
        s[i] = { ...s[i], status: 'done' }
        return { ...b, steps: s }
      })
      setBlocks([...blocksRef.current])
    }

    await delay(350)
  }, [])

  // ──── Flow: Fix Cold Outbound ────
  const handleFixCampaign = useCallback(async () => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)
    setActedRecs(prev => new Set(prev).add('fix-cold-outbound'))

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: 'Fix Cold Outbound Batch 3', timestamp: new Date() })

    await runThinking(
      'Fixing Cold Outbound Batch 3',
      'Analyzing issues and preparing optimizations.',
      ['Analyzing open rate drop patterns...', 'Identifying subject line improvements...', 'Preparing send time optimization...', 'Building fix plan...']
    )

    addBlock({
      id: `fixes-${Date.now()}`, type: 'fixes-preview', campaignName: 'Cold Outbound Batch 3',
      fixes: [
        { title: 'Personalize subject lines', description: 'Add company name and relevant context to each email', impact: 'Expected: +8-12% open rate' },
        { title: 'Optimize send timing', description: 'Shift from 7 AM to 9-10 AM based on open patterns', impact: 'Expected: +3-5% open rate' },
        { title: 'Clean bounce list', description: 'Remove 23 invalid/bouncing email addresses', impact: 'Expected: -5% bounce rate' },
      ],
      status: 'pending', timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  // ──── Flow: Refresh Competitor Displacement ────
  const handleRefreshCampaign = useCallback(async () => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)
    setActedRecs(prev => new Set(prev).add('refresh-competitor'))

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: 'Refresh Competitor Displacement', timestamp: new Date() })

    await runThinking(
      'Refreshing Competitor Displacement',
      'Drafting new subject lines and updating targeting.',
      ['Analyzing engagement patterns...', 'Generating new subject line variants...', 'Setting up A/B tests...', 'Personalizing for 89 leads...']
    )

    addBlock({
      id: `fixes-${Date.now()}`, type: 'fixes-preview', campaignName: 'Competitor Displacement',
      fixes: [
        { title: 'Curiosity-driven subject line', description: '"What {company} teams wish they knew before switching"', impact: 'More curiosity-driven, less salesy' },
        { title: 'Personalized signal reference', description: '"{name}, your team\'s comparison research caught my eye"', impact: 'References actual G2 research activity' },
        { title: 'Social proof + specific benefit', description: '"The 15-min migration that saved {company} 10hrs/week"', impact: 'Estimated: +8-15% open rate' },
      ],
      status: 'pending', timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  // ──── Flow: Create Campaign (from recommendation) ────
  const handleCreateCampaign = useCallback(async () => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)
    setActedRecs(prev => new Set(prev).add('create-campaign'))

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: 'Create campaign for high-intent leads', timestamp: new Date() })

    await runThinking(
      'Building campaign plan',
      'Analyzing high-intent leads and drafting email sequence.',
      ['Analyzing campaign context...', 'Evaluating lead sources and channels...', 'Matching best approach for outreach...', 'Drafting email sequence...', 'Setting up targeting...']
    )

    addBlock({
      id: `camp-${Date.now()}`, type: 'campaign-preview',
      campaign: {
        name: 'High-Intent Outreach Q1',
        type: 'Intent-Based',
        totalLeads: 34,
        cadence: '3 emails / 7 days',
        estimatedImpact: '8-12 meetings expected, $85K pipeline potential based on similar campaigns',
        leads: [
          { name: 'Sarah Chen', company: 'Datadog', score: 92 },
          { name: 'Alex Turner', company: 'Cloudflare', score: 88 },
          { name: 'Marcus Johnson', company: 'Stripe', score: 85 },
        ],
        emails: [
          { position: 1, subject: 'Quick question about your {topic}', sendDay: 'Day 1', cta: 'Book a call' },
          { position: 2, subject: 'How {similar_company} solved this', sendDay: 'Day 3', cta: 'Read case study' },
          { position: 3, subject: 'Your team vs. industry benchmarks', sendDay: 'Day 7', cta: 'ROI calculator' },
        ],
      },
      status: 'pending', timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  // ──── Flow: New campaign (multi-step contextual) ────
  const handleNewCampaign = useCallback(() => {
    if (processingRef.current) return

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: 'Create new campaign', timestamp: new Date() })

    addBlock({
      id: `opts-${Date.now()}`, type: 'options',
      optionFlow: 'campaign-type',
      question: 'What type of campaign would you like to create?',
      options: [
        { id: 'cold-outbound', label: 'Cold Outbound', description: 'Reach new prospects' },
        { id: 'event-followup', label: 'Event Follow-up', description: 'Post-event nurture' },
        { id: 're-engagement', label: 'Re-engagement', description: 'Win back cold leads' },
        { id: 'nurture', label: 'Content Nurture', description: 'Long-term education' },
      ],
      status: 'pending', timestamp: new Date()
    })
  }, [addBlock])

  const handleOptionSelect = useCallback(async (blockId: string, optionId: string, optionLabel: string) => {
    if (processingRef.current) return
    const block = blocksRef.current.find(b => b.id === blockId)
    const flow = block?.optionFlow || 'campaign-type'

    updateBlock(blockId, { status: 'selected' })
    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: optionLabel, timestamp: new Date() })

    // ── Step 1: Campaign type selected → show context-gathering options ──
    if (flow === 'campaign-type') {
      if (optionId === 'event-followup') {
        addBlock({
          id: `opts-${Date.now()}`, type: 'options', optionFlow: 'event-select',
          question: 'Which event would you like to follow up on?',
          options: [
            { id: 'webinar-feb', label: 'Product Webinar — Feb 2026', description: '234 registrants, 156 attended', meta: 'Feb 12' },
            { id: 'ibs-2026', label: 'IBS Conference 2026', description: '89 leads captured at booth', meta: 'Feb 8-10' },
            { id: 'summit-jan', label: 'DevOps Summit — Jan 2026', description: '312 registrants, 198 attended', meta: 'Jan 22' },
          ],
          status: 'pending', timestamp: new Date()
        })
      } else if (optionId === 'cold-outbound') {
        addBlock({
          id: `opts-${Date.now()}`, type: 'options', optionFlow: 'segment-select',
          question: 'Who do you want to target?',
          options: [
            { id: 'enterprise-vp', label: 'Enterprise VPs & Directors', description: '120 leads matching ICP, high-fit scores', meta: '120 leads' },
            { id: 'mid-market', label: 'Mid-Market Engineering Leads', description: 'Series B-D companies, engineering decision-makers', meta: '85 leads' },
            { id: 'intent-signals', label: 'Active Intent Signals', description: 'Bombora surges for your keywords this week', meta: '34 leads' },
          ],
          status: 'pending', timestamp: new Date()
        })
      } else if (optionId === 're-engagement') {
        addBlock({
          id: `opts-${Date.now()}`, type: 'options', optionFlow: 'reengage-select',
          question: 'Which segment should we re-engage?',
          options: [
            { id: 'completed-no-convert', label: 'Completed Sequence, No Conversion', description: 'Engaged with emails but didn\'t book — new angle needed', meta: '89 leads' },
            { id: 'gone-cold', label: 'Gone Cold (30+ days)', description: 'No activity in 30 days, worth a fresh approach', meta: '156 leads' },
            { id: 'previous-opp', label: 'Previous Opportunities', description: 'Closed-lost deals with new budget cycles starting', meta: '23 leads' },
          ],
          status: 'pending', timestamp: new Date()
        })
      } else if (optionId === 'nurture') {
        addBlock({
          id: `opts-${Date.now()}`, type: 'options', optionFlow: 'theme-select',
          question: 'What content theme should the nurture focus on?',
          options: [
            { id: 'devops-scaling', label: 'DevOps at Scale', description: 'For engineering leaders scaling teams and infrastructure', meta: '200 leads' },
            { id: 'security-compliance', label: 'Security & Compliance', description: 'SOC2, enterprise security, compliance content', meta: '145 leads' },
            { id: 'migration-guides', label: 'Migration & Adoption', description: 'For teams evaluating a switch from competitors', meta: '89 leads' },
          ],
          status: 'pending', timestamp: new Date()
        })
      }
      return
    }

    // ── Step 2: Context selected → thinking → lead preview → campaign preview ──
    processingRef.current = true
    setIsProcessing(true)

    if (flow === 'event-select') {
      const eventData: Record<string, { name: string; thinkingTitle: string; attendees: number; registered: number; summary: string; leads: WarmLead[]; emails: { position: number; subject: string; sendDay: string; cta: string }[]; impact: string; cadence: string }> = {
        'webinar-feb': {
          name: 'Webinar Follow-Up — Feb 2026',
          thinkingTitle: 'Pulling webinar attendee data',
          attendees: 156, registered: 234,
          summary: 'I found **156 attendees** and **78 no-shows** from the Feb product webinar. Here are the top leads with warm context:',
          leads: [
            { name: 'Emily Rodriguez', company: 'Figma', title: 'Head of Platform', score: 78, warmContext: 'Attended full session + Q&A. Visited pricing page the next day. Had a previous 5-min agent conversation about API integrations.', signals: ['Full session + Q&A', 'Pricing page visit next day', 'API conversation'] },
            { name: 'Kevin Zhao', company: 'Databricks', title: 'Engineering Lead', score: 61, warmContext: 'Registered but didn\'t attend. Visited product page twice since. Databricks is a target account with 2 other contacts in CRM.', signals: ['Registered, no-show', 'Product page 2x since', 'Target account'] },
            { name: 'Nina Patel', company: 'Amplitude', title: 'VP Product', score: 82, warmContext: 'Attended webinar and booked a meeting through the agent afterward. 15-min conversation about analytics integration. $80K pipeline potential.', signals: ['Meeting booked', '15-min agent chat', '$80K potential'] },
          ],
          emails: [
            { position: 1, subject: 'Thanks for joining — here\'s what you asked about', sendDay: 'Day 1', cta: 'Watch recording' },
            { position: 2, subject: 'The slides + a bonus resource for {company}', sendDay: 'Day 3', cta: 'Download slides' },
            { position: 3, subject: '{name}, ready to see it in action?', sendDay: 'Day 7', cta: 'Book a demo' },
          ],
          impact: '10-15 meetings expected, $95K pipeline potential. Attendees convert 3x higher than cold leads.',
          cadence: '3 emails / 7 days',
        },
        'ibs-2026': {
          name: 'IBS Conference Follow-Up 2026',
          thinkingTitle: 'Pulling IBS event lead data',
          attendees: 89, registered: 89,
          summary: 'I found **89 leads** captured at the IBS booth. Here are the top leads with context from booth conversations:',
          leads: [
            { name: 'Sarah Chen', company: 'Datadog', title: 'VP of Engineering', score: 92, warmContext: 'Stopped by booth, discussed enterprise SSO integration for 10 minutes. Took a demo and left a business card. Company recently raised Series D.', signals: ['Booth conversation (10 min)', 'Demo taken', 'Series D funding'] },
            { name: 'Alex Turner', company: 'Cloudflare', title: 'CTO', score: 88, warmContext: 'Met at IBS networking dinner. New CTO, interested in enterprise deployment options. Said he\'d evaluate in Q1. Company expanding into enterprise.', signals: ['Networking dinner meeting', 'Enterprise expansion', 'Q1 evaluation timeline'] },
            { name: 'David Chen', company: 'Twilio', title: 'Director of Engineering', score: 73, warmContext: 'Scanned badge at booth. Picked up the DevOps automation whitepaper. Bombora showing intent surges for your keywords.', signals: ['Badge scan at booth', 'Whitepaper pickup', 'Bombora intent surges'] },
          ],
          emails: [
            { position: 1, subject: 'Great meeting you at IBS, {name}', sendDay: 'Day 1', cta: 'Continue the conversation' },
            { position: 2, subject: 'The {topic} resource I mentioned at IBS', sendDay: 'Day 3', cta: 'Download resource' },
            { position: 3, subject: '{name}, let\'s pick up where we left off', sendDay: 'Day 7', cta: 'Book a call' },
          ],
          impact: '8-12 meetings expected, $110K pipeline potential. Booth leads have 2x higher reply rates.',
          cadence: '3 emails / 7 days',
        },
        'summit-jan': {
          name: 'DevOps Summit Follow-Up — Jan 2026',
          thinkingTitle: 'Pulling DevOps Summit attendee data',
          attendees: 198, registered: 312,
          summary: 'I found **198 attendees** and **114 no-shows** from the DevOps Summit. Here are the top leads:',
          leads: [
            { name: 'Marcus Johnson', company: 'Stripe', title: 'Director of DevOps', score: 85, warmContext: 'Attended the keynote and visited sponsor booth. Currently evaluating competitors on G2. Replied to a previous cold email asking about migration support.', signals: ['Keynote + booth visit', 'G2 competitor research', 'Migration inquiry'] },
            { name: 'James Park', company: 'Notion', title: 'Engineering Manager', score: 71, warmContext: 'Attended the "Scaling DevOps" track session. Downloaded the scaling guide afterward. High fit score but no direct engagement yet.', signals: ['Track session attended', 'Guide downloaded', 'ICP match'] },
            { name: 'Priya Sharma', company: 'HashiCorp', title: 'Sr. Platform Engineer', score: 67, warmContext: 'Attended and submitted a demo request form at the event mentioning Terraform integration. Previous sales cycle 8 months ago, new budget cycle starting.', signals: ['Demo request at event', 'Terraform integration need', 'Returning prospect'] },
          ],
          emails: [
            { position: 1, subject: 'Thanks for attending DevOps Summit, {name}', sendDay: 'Day 1', cta: 'Watch session recordings' },
            { position: 2, subject: 'What {similar_company} learned at the Summit', sendDay: 'Day 4', cta: 'Read case study' },
            { position: 3, subject: '{name}, let\'s talk about what you saw', sendDay: 'Day 8', cta: 'Book a call' },
          ],
          impact: '15-20 meetings expected, $130K pipeline potential. Event attendees show 40% higher intent.',
          cadence: '3 emails / 8 days',
        },
      }

      const event = eventData[optionId] || eventData['ibs-2026']

      await runThinking(
        event.thinkingTitle,
        `Analyzing attendee engagement and building warm context profiles.`,
        ['Pulling event registration data...', 'Matching with CRM records...', 'Building warm context profiles...', 'Analyzing engagement signals...', 'Drafting personalized sequence...']
      )

      addBlock({
        id: `ctx-${Date.now()}`, type: 'lead-context-preview',
        content: event.summary,
        contextSummary: [
          { label: 'Attended', value: String(event.attendees) },
          { label: 'Registered', value: String(event.registered) },
          { label: 'No-Shows', value: String(event.registered - event.attendees) },
        ],
        warmLeads: event.leads,
        campaign: { name: event.name, type: 'Event Follow-up', totalLeads: event.attendees, cadence: event.cadence, estimatedImpact: event.impact, leads: event.leads.map(l => ({ name: l.name, company: l.company, score: l.score })), emails: event.emails },
        timestamp: new Date()
      })

      addBlock({
        id: `camp-${Date.now()}`, type: 'campaign-preview',
        campaign: {
          name: event.name, type: 'Event Follow-up', totalLeads: event.attendees,
          cadence: event.cadence, estimatedImpact: event.impact,
          leads: event.leads.map(l => ({ name: l.name, company: l.company, score: l.score })),
          emails: event.emails,
        },
        status: 'pending', timestamp: new Date()
      })

    } else if (flow === 'segment-select') {
      const segData: Record<string, { name: string; total: number; summary: string; leads: WarmLead[]; emails: { position: number; subject: string; sendDay: string; cta: string }[]; impact: string }> = {
        'enterprise-vp': {
          name: 'Enterprise VP Outreach — Q1 2026', total: 120,
          summary: 'I found **120 enterprise VPs & Directors** matching your ICP. Here are the top prospects with context:',
          leads: [
            { name: 'Sarah Chen', company: 'Datadog', title: 'VP of Engineering', score: 92, warmContext: 'Visited pricing page 3 times in 2 hours. Had an 8-minute agent conversation about enterprise features and SSO integration.', signals: ['3x pricing page visits', 'Agent conversation (8 min)', 'Series D funding'] },
            { name: 'Alex Turner', company: 'Cloudflare', title: 'CTO', score: 88, warmContext: 'CTO just hired 3 months ago. Company announced expansion into enterprise segment. 12-min agent conversation about deployment options.', signals: ['New CTO (3 months)', 'Enterprise expansion', '12-min agent chat'] },
            { name: 'Nina Patel', company: 'Amplitude', title: 'VP Product', score: 82, warmContext: 'Booked a meeting via agent. 15-min conversation about analytics integration. $80K pipeline potential.', signals: ['Meeting booked', '15-min conversation', '$80K potential'] },
          ],
          emails: [
            { position: 1, subject: 'Quick question about {company}\'s infrastructure', sendDay: 'Day 1', cta: 'Book a call' },
            { position: 2, subject: 'How {similar_company} scaled with us', sendDay: 'Day 3', cta: 'Read case study' },
            { position: 3, subject: '{name}, your team vs. industry benchmarks', sendDay: 'Day 7', cta: 'ROI calculator' },
          ],
          impact: '15-20 meetings expected, $120K pipeline potential',
        },
        'mid-market': {
          name: 'Mid-Market Engineering Outreach', total: 85,
          summary: 'I found **85 mid-market engineering leads** at Series B-D companies. Here are the top prospects:',
          leads: [
            { name: 'James Park', company: 'Notion', title: 'Engineering Manager', score: 71, warmContext: 'Downloaded the "Scaling DevOps Teams" guide and read 4 blog posts this month. High fit score, no direct engagement yet.', signals: ['Guide download', '4 blog posts', 'ICP match'] },
            { name: 'David Chen', company: 'Twilio', title: 'Director of Engineering', score: 73, warmContext: 'Bombora surges for "DevOps automation". Visited 2 case study pages. Perfect ICP fit.', signals: ['Bombora intent surges', 'Case study visits', 'ICP fit'] },
            { name: 'Kevin Zhao', company: 'Databricks', title: 'Engineering Lead', score: 61, warmContext: 'Registered for Feb webinar but no-showed. Visited product page twice since. Target account with 2 other contacts.', signals: ['Webinar no-show', 'Product page visits', 'Multi-contact account'] },
          ],
          emails: [
            { position: 1, subject: 'Saw you\'re scaling your eng team, {name}', sendDay: 'Day 1', cta: 'Book a demo' },
            { position: 2, subject: 'How teams like {company} save 10hrs/week', sendDay: 'Day 4', cta: 'Watch 2-min video' },
            { position: 3, subject: '{name}, one more thing before I go', sendDay: 'Day 8', cta: 'Reply to chat' },
          ],
          impact: '10-15 meetings expected, $85K pipeline potential',
        },
        'intent-signals': {
          name: 'Intent-Based Outreach — Hot Signals', total: 34,
          summary: 'I found **34 leads** with active Bombora intent surges and recent website activity:',
          leads: [
            { name: 'David Chen', company: 'Twilio', title: 'Director of Engineering', score: 73, warmContext: 'Keyword surges for "DevOps automation" and "CI/CD tools". Visited 2 case studies. No conversation yet.', signals: ['Bombora: DevOps automation', 'Bombora: CI/CD tools', '2 case study views'] },
            { name: 'Sarah Chen', company: 'Datadog', title: 'VP of Engineering', score: 92, warmContext: 'Pricing page 3x in 2 hours. 8-min agent chat about SSO. SOC2 whitepaper download. Intent score off the charts.', signals: ['3x pricing page', 'Agent conversation', 'SOC2 whitepaper'] },
            { name: 'Marcus Johnson', company: 'Stripe', title: 'Director of DevOps', score: 85, warmContext: 'G2 competitor comparison research. Replied to cold email about migration support. Team is hiring 3 DevOps engineers.', signals: ['G2 research', 'Email reply', '3 DevOps hires'] },
          ],
          emails: [
            { position: 1, subject: '{name}, noticed your team is researching {topic}', sendDay: 'Day 1', cta: 'Book a call' },
            { position: 2, subject: 'What {similar_company} found when they evaluated', sendDay: 'Day 3', cta: 'Read comparison' },
            { position: 3, subject: 'Quick ROI calculation for {company}', sendDay: 'Day 5', cta: 'See your ROI' },
          ],
          impact: '8-12 meetings expected, $85K pipeline. Intent leads convert 4x higher.',
        },
      }

      const seg = segData[optionId] || segData['enterprise-vp']

      await runThinking(
        `Building ${optionLabel} campaign`,
        'Identifying target leads and analyzing engagement signals.',
        ['Filtering leads by segment...', 'Pulling engagement signals...', 'Building warm context profiles...', 'Drafting personalized sequence...']
      )

      addBlock({
        id: `ctx-${Date.now()}`, type: 'lead-context-preview',
        content: seg.summary,
        contextSummary: [
          { label: 'Total Leads', value: String(seg.total) },
          { label: 'Avg Score', value: String(Math.round(seg.leads.reduce((s, l) => s + l.score, 0) / seg.leads.length)) },
          { label: 'With Signals', value: String(Math.round(seg.total * 0.7)) },
        ],
        warmLeads: seg.leads,
        campaign: { name: seg.name, type: 'Cold Outbound', totalLeads: seg.total, cadence: '3 emails / 7 days', estimatedImpact: seg.impact, leads: seg.leads.map(l => ({ name: l.name, company: l.company, score: l.score })), emails: seg.emails },
        timestamp: new Date()
      })

      addBlock({
        id: `camp-${Date.now()}`, type: 'campaign-preview',
        campaign: {
          name: seg.name, type: 'Cold Outbound', totalLeads: seg.total,
          cadence: '3 emails / 7 days', estimatedImpact: seg.impact,
          leads: seg.leads.map(l => ({ name: l.name, company: l.company, score: l.score })),
          emails: seg.emails,
        },
        status: 'pending', timestamp: new Date()
      })

    } else if (flow === 'reengage-select') {
      const reData: Record<string, { name: string; total: number; summary: string; leads: WarmLead[]; emails: { position: number; subject: string; sendDay: string; cta: string }[]; impact: string }> = {
        'completed-no-convert': {
          name: 'Re-engagement — Unconverted Engaged Leads', total: 89,
          summary: 'I found **89 leads** who engaged with emails but didn\'t convert. Here are the top candidates with a fresh angle:',
          leads: [
            { name: 'Lisa Wang', company: 'GitLab', title: 'Head of Infrastructure', score: 58, warmContext: 'Opened 4/5 cold emails, clicked ROI calculator but abandoned mid-flow. Good engagement but needs a different angle to convert.', signals: ['4/5 emails opened', 'ROI calc abandoned', 'Re-engagement candidate'] },
            { name: 'Kevin Zhao', company: 'Databricks', title: 'Engineering Lead', score: 61, warmContext: 'Registered for webinar but no-showed. Product page visits suggest interest. Multi-contact target account.', signals: ['Webinar no-show', 'Product page 2x', 'Target account'] },
          ],
          emails: [
            { position: 1, subject: '{name}, we\'ve shipped something new since we last talked', sendDay: 'Day 1', cta: 'See what\'s new' },
            { position: 2, subject: 'A {company}-specific use case you might like', sendDay: 'Day 7', cta: 'View use case' },
          ],
          impact: '5-8 meetings expected, $45K pipeline potential',
        },
        'gone-cold': {
          name: 'Re-engagement — Cold Leads Revival', total: 156,
          summary: 'I found **156 leads** with no activity in 30+ days. Here are some worth re-engaging:',
          leads: [
            { name: 'Tom Bradley', company: 'Shopify', title: 'Staff Engineer', score: 34, warmContext: 'Added via LinkedIn import. 0/4 emails opened. Possible deliverability issue — or wrong contact. Worth a fresh channel.', signals: ['0/4 emails opened', 'No website activity', 'Deliverability concern'] },
            { name: 'Rachel Kim', company: 'Vercel', title: 'VP of Sales', score: 45, warmContext: 'Opened 3 emails but never clicked. VP Sales is atypical persona. May be evaluating for internal use.', signals: ['3 opens, 0 clicks', 'Atypical persona', 'Low engagement'] },
          ],
          emails: [
            { position: 1, subject: 'Breaking up (unless you say otherwise)', sendDay: 'Day 1', cta: 'Stay in touch' },
            { position: 2, subject: '{name}, thought you\'d want to know about this', sendDay: 'Day 14', cta: 'See announcement' },
          ],
          impact: '3-5 meetings expected, $25K pipeline. Low cost, high upside.',
        },
        'previous-opp': {
          name: 'Re-engagement — Past Opportunities', total: 23,
          summary: 'I found **23 leads** from closed-lost deals with new budget cycles starting:',
          leads: [
            { name: 'Priya Sharma', company: 'HashiCorp', title: 'Sr. Platform Engineer', score: 67, warmContext: 'Previous $45K opportunity lost to timing 8 months ago. New budget cycle starting in Q1. Recently submitted a demo request mentioning Terraform integration.', signals: ['Previous opp: $45K', 'New budget cycle', 'Demo request submitted'] },
          ],
          emails: [
            { position: 1, subject: '{name}, things have changed since we last connected', sendDay: 'Day 1', cta: 'See what\'s new' },
            { position: 2, subject: 'A quick {company}-specific ROI snapshot', sendDay: 'Day 5', cta: 'View your ROI' },
            { position: 3, subject: '{name}, 15 minutes to revisit?', sendDay: 'Day 10', cta: 'Book a call' },
          ],
          impact: '4-6 meetings expected, $65K pipeline. Returning prospects close 2x faster.',
        },
      }

      const re = reData[optionId] || reData['completed-no-convert']

      await runThinking(
        `Building re-engagement campaign`,
        'Analyzing drop-off patterns and crafting a fresh approach.',
        ['Identifying re-engagement candidates...', 'Analyzing previous engagement...', 'Crafting new messaging angle...', 'Building personalized sequence...']
      )

      addBlock({
        id: `ctx-${Date.now()}`, type: 'lead-context-preview',
        content: re.summary,
        contextSummary: [
          { label: 'Total Leads', value: String(re.total) },
          { label: 'Avg Score', value: String(Math.round(re.leads.reduce((s, l) => s + l.score, 0) / re.leads.length)) },
          { label: 'Prev. Engaged', value: `${Math.round(re.total * 0.6)}` },
        ],
        warmLeads: re.leads,
        campaign: { name: re.name, type: 'Re-engagement', totalLeads: re.total, cadence: '2 emails / 14 days', estimatedImpact: re.impact, leads: re.leads.map(l => ({ name: l.name, company: l.company, score: l.score })), emails: re.emails },
        timestamp: new Date()
      })

      addBlock({
        id: `camp-${Date.now()}`, type: 'campaign-preview',
        campaign: {
          name: re.name, type: 'Re-engagement', totalLeads: re.total,
          cadence: '2 emails / 14 days', estimatedImpact: re.impact,
          leads: re.leads.map(l => ({ name: l.name, company: l.company, score: l.score })),
          emails: re.emails,
        },
        status: 'pending', timestamp: new Date()
      })

    } else if (flow === 'theme-select') {
      const themeData: Record<string, { name: string; total: number; summary: string; leads: WarmLead[]; emails: { position: number; subject: string; sendDay: string; cta: string }[]; impact: string }> = {
        'devops-scaling': {
          name: 'Content Nurture — DevOps at Scale', total: 200,
          summary: 'I found **200 leads** interested in DevOps scaling content based on their engagement patterns:',
          leads: [
            { name: 'James Park', company: 'Notion', title: 'Engineering Manager', score: 71, warmContext: 'Downloaded "Scaling DevOps Teams" guide. Read 4 blog posts on CI/CD and infrastructure. High fit, needs warming up.', signals: ['Guide download', '4 blog posts', 'ICP match'] },
            { name: 'David Chen', company: 'Twilio', title: 'Director of Engineering', score: 73, warmContext: 'Bombora surges for "DevOps automation". Viewed 2 case studies on enterprise transformation.', signals: ['Bombora intent', 'Case study views', 'ICP fit'] },
          ],
          emails: [
            { position: 1, subject: 'Weekly insight: Scaling your DevOps org', sendDay: 'Week 1', cta: 'Read article' },
            { position: 2, subject: 'New guide: Infrastructure as Code best practices', sendDay: 'Week 2', cta: 'Download guide' },
            { position: 3, subject: 'How {similar_company} scaled their pipeline 10x', sendDay: 'Week 3', cta: 'Read case study' },
          ],
          impact: '8-12 meetings expected over 6 weeks, $70K pipeline potential',
        },
        'security-compliance': {
          name: 'Content Nurture — Security & Compliance', total: 145,
          summary: 'I found **145 leads** with security and compliance interests:',
          leads: [
            { name: 'Sarah Chen', company: 'Datadog', title: 'VP of Engineering', score: 92, warmContext: 'Downloaded SOC2 compliance whitepaper. Asking about enterprise SSO in agent conversations.', signals: ['SOC2 whitepaper', 'SSO inquiry', 'Enterprise features'] },
          ],
          emails: [
            { position: 1, subject: 'Your SOC2 compliance checklist for 2026', sendDay: 'Week 1', cta: 'Download checklist' },
            { position: 2, subject: 'How {similar_company} achieved SOC2 in 30 days', sendDay: 'Week 2', cta: 'Read case study' },
            { position: 3, subject: '{name}, security deep-dive for {company}', sendDay: 'Week 3', cta: 'Watch webinar' },
          ],
          impact: '6-10 meetings expected over 6 weeks, $55K pipeline potential',
        },
        'migration-guides': {
          name: 'Content Nurture — Migration & Adoption', total: 89,
          summary: 'I found **89 leads** evaluating migrations from competitors:',
          leads: [
            { name: 'Marcus Johnson', company: 'Stripe', title: 'Director of DevOps', score: 85, warmContext: 'Actively researching competitors on G2. Replied asking about migration support timeline. Team is hiring.', signals: ['G2 comparison', 'Migration inquiry', 'Team growth'] },
          ],
          emails: [
            { position: 1, subject: 'The migration guide your team needs', sendDay: 'Week 1', cta: 'Download guide' },
            { position: 2, subject: 'Migration takes 15 minutes, not 15 days', sendDay: 'Week 2', cta: 'See how' },
            { position: 3, subject: '{name}, talk to someone who switched from {competitor}', sendDay: 'Week 3', cta: 'Book a call' },
          ],
          impact: '5-8 meetings expected over 4 weeks, $50K pipeline potential',
        },
      }

      const theme = themeData[optionId] || themeData['devops-scaling']

      await runThinking(
        `Building ${optionLabel} nurture`,
        'Matching leads to content themes based on engagement.',
        ['Analyzing content engagement patterns...', 'Segmenting by interest signals...', 'Building personalized content tracks...', 'Drafting email sequence...']
      )

      addBlock({
        id: `ctx-${Date.now()}`, type: 'lead-context-preview',
        content: theme.summary,
        contextSummary: [
          { label: 'Total Leads', value: String(theme.total) },
          { label: 'Content Engaged', value: `${Math.round(theme.total * 0.4)}` },
          { label: 'Active Signals', value: `${Math.round(theme.total * 0.25)}` },
        ],
        warmLeads: theme.leads,
        campaign: { name: theme.name, type: 'Content Nurture', totalLeads: theme.total, cadence: '1 email / week', estimatedImpact: theme.impact, leads: theme.leads.map(l => ({ name: l.name, company: l.company, score: l.score })), emails: theme.emails },
        timestamp: new Date()
      })

      addBlock({
        id: `camp-${Date.now()}`, type: 'campaign-preview',
        campaign: {
          name: theme.name, type: 'Content Nurture', totalLeads: theme.total,
          cadence: '1 email / week', estimatedImpact: theme.impact,
          leads: theme.leads.map(l => ({ name: l.name, company: l.company, score: l.score })),
          emails: theme.emails,
        },
        status: 'pending', timestamp: new Date()
      })
    }

    processingRef.current = false
    setIsProcessing(false)
  }, [updateBlock, addBlock, runThinking])

  // ──── Flow: Apply fixes ────
  const handleApplyFixes = useCallback(async (blockId: string, campaignName: string) => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)
    updateBlock(blockId, { status: 'applied' })

    await runThinking(
      'Applying changes',
      `Updating ${campaignName} with optimizations.`,
      ['Applying changes...', 'Verifying updates...', 'Syncing with campaign engine...']
    )

    addBlock({
      id: `result-${Date.now()}`, type: 'result', icon: 'success',
      content: `All fixes applied to **${campaignName}**!\n\n• Subject lines personalized\n• Send timing optimized to 9 AM\n• Bounce list cleaned (23 removed)\n\nMonitoring performance for 48 hours. I'll report back on improvements.`,
      timestamp: new Date()
    })

    const nextActions: ActionItem[] = []
    if (!actedRecs.has('refresh-competitor')) nextActions.push({ id: 'refresh-competitor', label: 'Refresh Competitor Displacement', variant: 'primary' })
    if (!actedRecs.has('create-campaign')) nextActions.push({ id: 'create-campaign', label: 'Create New Campaign', variant: 'secondary' })
    nextActions.push({ id: 'new-campaign', label: 'Start Custom Campaign', variant: 'secondary' })

    addBlock({ id: `actions-${Date.now()}`, type: 'next-actions', actions: nextActions, timestamp: new Date() })

    processingRef.current = false
    setIsProcessing(false)
  }, [updateBlock, addBlock, runThinking, actedRecs])

  const handleCancelFixes = useCallback((blockId: string) => {
    updateBlock(blockId, { status: 'cancelled' })
    addBlock({
      id: `agent-${Date.now()}`, type: 'agent-text',
      content: "Got it — I'll hold off on those changes. Let me know if you'd like to try a different approach.",
      timestamp: new Date()
    })
  }, [updateBlock, addBlock])

  // ──── Flow: Launch / Discard campaign ────
  const handleLaunchCampaign = useCallback(async (blockId: string, campaignName: string) => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)
    updateBlock(blockId, { status: 'launched' })

    await runThinking(
      'Launching campaign',
      `Setting up ${campaignName} for delivery.`,
      ['Finalizing lead enrollment...', 'Scheduling email sequence...', 'Enabling engagement monitoring...']
    )

    addBlock({
      id: `result-${Date.now()}`, type: 'result', icon: 'success',
      content: `**${campaignName}** is now live!\n\n• Leads enrolled and ready\n• First email sends tomorrow at 9:00 AM\n• Engagement monitoring enabled\n• Pre-send intelligence check scheduled\n\nI'll notify you of replies and meetings booked.`,
      timestamp: new Date()
    })

    const nextActions: ActionItem[] = []
    if (!actedRecs.has('fix-cold-outbound')) nextActions.push({ id: 'fix-cold-outbound', label: 'Fix Cold Outbound Batch 3', variant: 'primary' })
    if (!actedRecs.has('refresh-competitor')) nextActions.push({ id: 'refresh-competitor', label: 'Refresh Competitor Displacement', variant: 'secondary' })
    nextActions.push({ id: 'new-campaign', label: 'Create Another Campaign', variant: 'secondary' })

    addBlock({ id: `actions-${Date.now()}`, type: 'next-actions', actions: nextActions, timestamp: new Date() })

    processingRef.current = false
    setIsProcessing(false)
  }, [updateBlock, addBlock, runThinking, actedRecs])

  const handleDiscardCampaign = useCallback((blockId: string) => {
    updateBlock(blockId, { status: 'discarded' })
    addBlock({
      id: `agent-${Date.now()}`, type: 'agent-text',
      content: "Campaign plan discarded. I'll keep the leads in your pipeline for when you're ready. What else would you like to work on?",
      timestamp: new Date()
    })
    addBlock({
      id: `actions-${Date.now()}`, type: 'next-actions',
      actions: [
        { id: 'create-campaign', label: 'Try Different Campaign', variant: 'primary' },
        { id: 'new-campaign', label: 'Custom Campaign', variant: 'secondary' },
      ],
      timestamp: new Date()
    })
  }, [updateBlock, addBlock])

  // ──── Flow: Data source imports ────
  const handleCsvImport = useCallback(async () => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: 'Uploaded CSV leads', timestamp: new Date() })

    await runThinking(
      'Processing your leads',
      'Analyzing 248 leads to build campaign recommendations.',
      ['Parsing CSV file (248 rows)...', 'Validating email addresses...', 'Cross-referencing with CRM...', 'Enriching lead profiles...', 'Building warm context...']
    )

    addBlock({
      id: `agent-${Date.now()}`, type: 'agent-text',
      content: '**CSV Import Complete** — 248 leads processed.\n\n• 231 valid emails (17 invalid/duplicate)\n• 89 already in CRM — warm context merged\n• 142 new leads — enrichment complete\n\n**Key Findings:**\n• **34 leads** showing active intent signals\n• **12 leads** visited your website in the past 30 days\n• **8 leads** at accounts with existing opportunities',
      timestamp: new Date()
    })

    addBlock({
      id: `actions-${Date.now()}`, type: 'next-actions',
      actions: [
        { id: 'create-campaign', label: 'Create Intent Campaign (34 leads)', variant: 'primary' },
        { id: 'new-campaign', label: 'Create Custom Campaign', variant: 'secondary' },
      ],
      timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  const handleHubspotImport = useCallback(async (listCount: number, leadCount: number) => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: `Imported ${listCount} HubSpot list${listCount > 1 ? 's' : ''}`, timestamp: new Date() })

    await runThinking(
      'Importing HubSpot leads',
      `Processing ${leadCount.toLocaleString()} leads from ${listCount} list${listCount > 1 ? 's' : ''}.`,
      ['Connecting to HubSpot...', 'Pulling lead data...', 'Cross-referencing with existing records...', 'Building warm context profiles...']
    )

    addBlock({
      id: `agent-${Date.now()}`, type: 'agent-text',
      content: `**HubSpot Import Complete** — ${leadCount.toLocaleString()} leads from ${listCount} list${listCount > 1 ? 's' : ''}.\n\n• Profiles enriched and warm context built\n• Duplicates merged with existing records\n• Ready for campaign targeting`,
      timestamp: new Date()
    })

    addBlock({
      id: `actions-${Date.now()}`, type: 'next-actions',
      actions: [
        { id: 'create-campaign', label: 'Create Campaign from Leads', variant: 'primary' },
        { id: 'new-campaign', label: 'Custom Campaign', variant: 'secondary' },
      ],
      timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  const handleCaptureImport = useCallback(async (month: string, total: number) => {
    if (processingRef.current) return
    processingRef.current = true
    setIsProcessing(true)

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: `Importing ${month} captures`, timestamp: new Date() })

    await runThinking(
      'Importing lead captures',
      `Processing ${total} leads from ${month}.`,
      ['Pulling form submissions...', 'Pulling agent conversations...', 'Enriching profiles...', 'Building warm context...']
    )

    addBlock({
      id: `agent-${Date.now()}`, type: 'agent-text',
      content: `**Lead Capture Import Complete** — ${total} leads from ${month}.\n\n• Form submissions and agent conversations imported\n• Profiles enriched with warm context\n• Ready for campaign targeting`,
      timestamp: new Date()
    })

    addBlock({
      id: `actions-${Date.now()}`, type: 'next-actions',
      actions: [
        { id: 'create-campaign', label: 'Create Follow-up Campaign', variant: 'primary' },
        { id: 'new-campaign', label: 'Custom Campaign', variant: 'secondary' },
      ],
      timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [addBlock, runThinking])

  // Import event listener
  useEffect(() => {
    if (!importEvent) return
    const event = importEvent
    setImportEvent(null)

    if (event.type === 'csv') handleCsvImport()
    else if (event.type === 'hubspot') handleHubspotImport(event.data?.listCount || 0, event.data?.leadCount || 0)
    else if (event.type === 'capture') handleCaptureImport(event.data?.month || '', event.data?.leadCount || 0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [importEvent])

  // ──── Free-form text ────
  const handleSend = useCallback(async () => {
    if (!input.trim() || processingRef.current) return
    const text = input.trim()
    setInput('')
    processingRef.current = true
    setIsProcessing(true)

    addBlock({ id: `ua-${Date.now()}`, type: 'user-action', label: text, timestamp: new Date() })

    await runThinking(
      'Analyzing your request',
      'Pulling relevant data and generating recommendations.',
      ['Understanding context...', 'Pulling campaign data...', 'Generating response...']
    )

    const lower = text.toLowerCase()
    let response: string
    if (lower.includes('fix') || lower.includes('cold outbound') || lower.includes('critical')) {
      response = "I've analyzed **Cold Outbound Batch 3** and found 3 issues:\n\n• **Subject lines too generic** — switching to personalized\n→ Expected: +8-12% open rate\n\n• **Send timing off** — shifting to 9-10 AM\n→ Expected: +3-5% open rate\n\n• **23% bouncing** — cleaning list\n→ Expected: -5% bounce rate"
    } else if (lower.includes('campaign') || lower.includes('create') || lower.includes('launch')) {
      response = "I can help you build a new campaign. Based on your current data, I see opportunities across high-intent leads, event follow-ups, and re-engagement.\n\nUse the quick actions below to get started, or tell me more about what you have in mind."
    } else if (lower.includes('performance') || lower.includes('stats') || lower.includes('metrics') || lower.includes('how')) {
      response = "Here's your campaign overview:\n\n• **6 active campaigns** running\n• **826 active leads** (+5.2%)\n• **42 meetings booked** this period (+16.7%)\n• **$1.08M pipeline** generated (+22.4%)\n• **38.4% avg open rate** (benchmark: 42%)\n\nTop performer: **Enterprise ABM Q1** with 48.2% open rate and 12 meetings booked."
    } else {
      response = "Based on your current campaign data:\n\n• **6 campaigns** active across nurture, outbound, and event follow-up\n• **12 meetings** booked this period (Enterprise ABM Q1 driving most)\n• **2 campaigns** need attention (Cold Outbound Batch 3 is critical)\n\nI can help with fixes, new campaigns, or performance analysis."
    }

    addBlock({ id: `agent-${Date.now()}`, type: 'agent-text', content: response, timestamp: new Date() })

    addBlock({
      id: `actions-${Date.now()}`, type: 'next-actions',
      actions: [
        { id: 'fix-cold-outbound', label: 'Fix Critical Campaign', variant: 'primary' },
        { id: 'create-campaign', label: 'Create New Campaign', variant: 'secondary' },
        { id: 'refresh-competitor', label: 'Refresh Subject Lines', variant: 'secondary' },
      ],
      timestamp: new Date()
    })

    processingRef.current = false
    setIsProcessing(false)
  }, [input, addBlock, runThinking])

  // ──── Central action router ────
  const handleAction = useCallback((actionId: string) => {
    switch (actionId) {
      case 'fix-cold-outbound': handleFixCampaign(); break
      case 'refresh-competitor': handleRefreshCampaign(); break
      case 'create-campaign': handleCreateCampaign(); break
      case 'new-campaign': handleNewCampaign(); break
    }
  }, [handleFixCampaign, handleRefreshCampaign, handleCreateCampaign, handleNewCampaign])

  // ──── Block renderer ────
  const renderBlock = useCallback((block: ConvBlock) => {
    switch (block.type) {
      case 'user-action':
        return <UserActionBlock key={block.id} label={block.label || ''} />
      case 'thinking':
        return <ThinkingBlock key={block.id} block={block} />
      case 'agent-text':
        return <AgentTextBlock key={block.id} content={block.content || ''} />
      case 'result':
        return <ResultBlock key={block.id} block={block} />
      case 'lead-context-preview':
        return <LeadContextPreviewBlock key={block.id} block={block} />
      case 'fixes-preview':
        return (
          <FixesPreviewBlock
            key={block.id}
            block={block}
            onApply={() => handleApplyFixes(block.id, block.campaignName || '')}
            onCancel={() => handleCancelFixes(block.id)}
          />
        )
      case 'campaign-preview':
        return (
          <CampaignPreviewBlock
            key={block.id}
            block={block}
            onLaunch={() => handleLaunchCampaign(block.id, block.campaign?.name || '')}
            onDiscard={() => handleDiscardCampaign(block.id)}
          />
        )
      case 'next-actions':
        return <NextActionsBlock key={block.id} block={block} onAction={handleAction} />
      case 'options':
        return (
          <OptionsBlock
            key={block.id}
            block={block}
            onSelect={(optId, label) => handleOptionSelect(block.id, optId, label)}
          />
        )
      default:
        return null
    }
  }, [handleAction, handleApplyFixes, handleCancelFixes, handleLaunchCampaign, handleDiscardCampaign, handleOptionSelect])

  return (
    <div className="flex flex-col h-screen">
      <PageHeader />

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">

          {/* ──── Welcome Section ──── */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} className="space-y-6">
            <div className="flex gap-3 items-start">
              <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-accent" />
              </div>
              <div className="pt-1">
                <h2 className="text-[18px] font-semibold text-white">Good morning, Dana!</h2>
                <p className="text-[14px] text-white/40 mt-1">I&apos;ve been analyzing your campaigns overnight. Import data or act on my recommendations below.</p>
              </div>
            </div>

            {/* Data Sources */}
            <div className="flex gap-3">
              <DataSourceCard icon={Upload} iconColor="text-violet-400" label="Upload CSV" description="Import lead lists" onClick={() => setCsvModalOpen(true)} disabled={isProcessing} />
              <DataSourceCard icon={Link} iconColor="text-orange-400" label="HubSpot Lists" description="Connect & sync" onClick={() => setHubspotModalOpen(true)} disabled={isProcessing} />
              <DataSourceCard icon={UserPlus} iconColor="text-emerald-400" label="Lead Captures" description="Import forms" onClick={() => setLeadCaptureModalOpen(true)} disabled={isProcessing} />
            </div>

            {/* Recommendations */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-3.5 h-3.5 text-white/20" />
                <h3 className="text-[12px] font-semibold text-white/30 uppercase tracking-wider">Needs Your Attention</h3>
              </div>
              {RECOMMENDATIONS.map(rec => (
                <RecommendationCard
                  key={rec.id}
                  rec={rec}
                  onAction={() => handleAction(rec.id)}
                  acted={actedRecs.has(rec.id)}
                  disabled={isProcessing}
                />
              ))}
            </div>

            <button
              onClick={handleNewCampaign}
              disabled={isProcessing}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed text-[13px] font-medium transition-all',
                isProcessing
                  ? 'border-white/[0.04] text-white/15 cursor-not-allowed'
                  : 'border-white/[0.08] text-white/30 hover:border-accent/30 hover:text-accent/70 hover:bg-accent/5'
              )}
            >
              <Plus className="w-4 h-4" />
              Create New Campaign
            </button>
          </motion.div>

          {/* Conversation separator */}
          {blocks.length > 0 && <div className="border-t border-white/[0.06]" />}

          {/* Conversation Blocks */}
          <div className="space-y-6">
            {blocks.map(renderBlock)}
          </div>

          <div ref={scrollRef} className="h-4" />
        </div>
      </div>

      {/* Input Bar */}
      <div className="p-4 border-t border-white/[0.06] bg-surface-50">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-3 bg-surface-200 rounded-xl px-4 py-3 border border-white/[0.06] focus-within:border-accent/30 transition-colors">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Ask anything or describe a campaign..."
              className="flex-1 bg-transparent text-sm text-white/80 placeholder:text-white/25 outline-none"
              disabled={isProcessing}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim() || isProcessing}
              className={cn(
                'p-2 rounded-lg transition-all',
                input.trim() && !isProcessing ? 'bg-accent text-white hover:bg-accent-hover' : 'text-white/20'
              )}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-white/15 text-center mt-2">{AGENT_NAME} can create campaigns, fix issues, and manage your email outreach</p>
        </div>
      </div>
    </div>
  )
}
