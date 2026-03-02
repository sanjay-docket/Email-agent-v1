'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useStore } from '@/lib/store'
import { cn, getScoreBadge } from '@/lib/utils'
import type { Account } from '@/lib/mock-data'
import {
  Search, TrendingUp, TrendingDown, ChevronDown, ChevronUp,
  Flame, Users, Lightbulb, Signal, ArrowUpDown
} from 'lucide-react'

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

type SortKey = 'score' | 'trend'

function ScoreBadge({ score }: { score: number }) {
  const badge = getScoreBadge(score)
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border', badge.color)}>
      {score}
      <span className="opacity-60">&middot;</span>
      {badge.label}
    </span>
  )
}

function AccountCard({ account }: { account: Account }) {
  const [expanded, setExpanded] = useState(false)
  const leads = useStore(s => s.leads)
  const campaigns = useStore(s => s.campaigns)
  const isPositive = account.scoreTrend >= 0
  const TrendIcon = isPositive ? TrendingUp : TrendingDown
  const linkedLeads = leads.filter(l => account.leadIds.includes(l.id))

  const linkedCampaigns = Array.from(new Set(linkedLeads.map(l => l.currentCampaign)))
    .map(name => campaigns.find(c => c.name === name))
    .filter(Boolean)

  return (
    <div className="rounded-xl bg-surface-100 border border-white/[0.06] hover:border-white/[0.12] transition-all">
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-[16px] font-semibold text-white">{account.company}</h3>
              <ScoreBadge score={account.score} />
              <div className={cn(
                'flex items-center gap-1 text-[11px] font-medium',
                isPositive ? 'text-emerald-400' : 'text-red-400'
              )}>
                <TrendIcon className="w-3 h-3" />
                {isPositive ? '+' : ''}{account.scoreTrend}
              </div>
            </div>

            {/* Top Signal */}
            <div className="flex items-center gap-2 mb-3">
              <Signal className="w-3.5 h-3.5 text-amber-400/60" />
              <span className="text-[13px] text-white/50">{account.topSignal}</span>
            </div>

            {/* Lead counts + Recommendation */}
            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1.5">
                {account.hotLeads > 0 && <Flame className="w-3.5 h-3.5 text-red-400" />}
                <span className="text-[12px] text-white/40">
                  {account.hotLeads > 0 && <span className="text-red-400 font-medium">{account.hotLeads} hot</span>}
                  {account.hotLeads > 0 && ' / '}
                  {account.totalLeads} total leads
                </span>
              </div>
            </div>

            {/* Recommendation */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/5 border border-accent/10">
              <Lightbulb className="w-3.5 h-3.5 text-accent/60 mt-0.5 shrink-0" />
              <span className="text-[12px] text-accent/80">{account.recommendation}</span>
            </div>

            {/* Linked campaigns */}
            {linkedCampaigns.length > 0 && (
              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <span className="text-[10px] text-white/25">Campaigns:</span>
                {linkedCampaigns.map(c => c && (
                  <span key={c.id} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-200 text-white/50 border border-white/[0.06]">
                    {c.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Expand toggle */}
        {linkedLeads.length > 0 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-between mt-4 pt-3 border-t border-white/[0.04] text-[12px] text-white/40 hover:text-white/60 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {linkedLeads.length} associated lead{linkedLeads.length !== 1 ? 's' : ''}
            </span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Expanded leads */}
      <AnimatePresence>
        {expanded && linkedLeads.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-white/[0.04]">
              <div className="pt-3 space-y-2">
                {linkedLeads.map(lead => {
                  const badge = getScoreBadge(lead.score)
                  return (
                    <div key={lead.id} className="flex items-center justify-between p-3 rounded-lg bg-surface-200/50 border border-white/[0.04]">
                      <div className="min-w-0">
                        <p className="text-[13px] text-white/80 font-medium">{lead.name}</p>
                        <p className="text-[11px] text-white/30">{lead.title} &middot; {lead.email}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-medium border', badge.color)}>
                          {lead.score} &middot; {badge.label}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-surface-300 text-white/50">
                          {lead.status}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function AccountsView() {
  const accounts = useStore(s => s.accounts)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('score')

  const filtered = accounts
    .filter(a => {
      if (search && !a.company.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score
      return b.scoreTrend - a.scoreTrend
    })

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="h-12 px-6 flex items-center justify-between border-b border-white/[0.06] bg-surface-50/50 shrink-0">
        <h1 className="text-sm font-semibold text-white/80">Accounts</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/25" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search accounts..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-surface-200 text-[12px] text-white/70 placeholder:text-white/25 border border-white/[0.06] focus:outline-none focus:border-accent/30 w-48 transition-colors"
            />
          </div>
          <div className="flex items-center gap-1 bg-surface-200 rounded-lg p-0.5">
            {(['score', 'trend'] as SortKey[]).map(key => (
              <button
                key={key}
                onClick={() => setSortBy(key)}
                className={cn(
                  'flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition-all',
                  sortBy === key ? 'bg-accent text-white' : 'text-white/40 hover:text-white/60'
                )}
              >
                <ArrowUpDown className="w-3 h-3" />
                {key === 'score' ? 'Score' : 'Trending'}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Accounts List */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <motion.div {...fadeUp} className="space-y-4">
            {filtered.map(account => (
              <AccountCard key={account.id} account={account} />
            ))}
          </motion.div>
          {filtered.length === 0 && (
            <div className="text-center py-16">
              <p className="text-sm text-white/30">No accounts match your search</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
