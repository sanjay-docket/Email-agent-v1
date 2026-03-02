'use client'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { useStore } from '@/lib/store'
import { cn, formatNumber, formatCurrency, formatPercent } from '@/lib/utils'
import { healthMetrics, funnelData, performanceTrendData } from '@/lib/mock-data'
import {
  Users, Mail, CalendarCheck, Eye, DollarSign, MessageSquare,
  TrendingUp, TrendingDown, ArrowRight, Filter, ChevronDown
} from 'lucide-react'
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid
} from 'recharts'

const fadeUp = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4 } }

const TIME_RANGES = ['7d', '30d', '90d'] as const
const CHANNELS = ['All Channels', 'Email', 'LinkedIn', 'Website', 'Events', 'Agent'] as const
const TIERS = ['All Tiers', 'Enterprise', 'Mid-Market', 'SMB'] as const

interface KpiConfig {
  key: keyof typeof healthMetrics
  label: string
  icon: React.ElementType
  format: (v: number) => string
  suffix?: string
  benchmark?: number
  benchmarkLabel?: string
  extra?: string
}

const KPI_CARDS: KpiConfig[] = [
  { key: 'activeLeads', label: 'Active Leads', icon: Users, format: formatNumber, extra: 'across 6 campaigns' },
  { key: 'emailsSent', label: 'Emails Sent', icon: Mail, format: formatNumber },
  { key: 'meetingsBooked', label: 'Meetings Booked', icon: CalendarCheck, format: (v) => v.toString(), extra: '+6 vs last period' },
  { key: 'avgOpenRate', label: 'Avg Open Rate', icon: Eye, format: formatPercent, suffix: '%', benchmark: 42, benchmarkLabel: 'Industry avg' },
  { key: 'pipelineGenerated', label: 'Pipeline Generated', icon: DollarSign, format: formatCurrency },
  { key: 'replyRate', label: 'Reply Rate', icon: MessageSquare, format: formatPercent, suffix: '%', benchmark: 10, benchmarkLabel: 'Good threshold' },
]

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i, v }))
  return (
    <div className="w-full h-8">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#spark-${color})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function KpiCard({ config }: { config: KpiConfig }) {
  const metric = healthMetrics[config.key]
  const isPositive = metric.trend >= 0
  const TrendIcon = isPositive ? TrendingUp : TrendingDown
  const sparkColor = isPositive ? '#34d399' : '#f87171'

  return (
    <div className="p-4 rounded-xl bg-surface-100 border border-white/[0.06] hover:border-white/[0.12] transition-all group cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <config.icon className="w-4 h-4 text-white/30" />
          <span className="text-[11px] text-white/40 font-medium uppercase tracking-wider">{config.label}</span>
        </div>
        <div className={cn(
          'flex items-center gap-1 text-[11px] font-medium',
          isPositive ? 'text-emerald-400' : 'text-red-400'
        )}>
          <TrendIcon className="w-3 h-3" />
          {isPositive ? '+' : ''}{metric.trend}%
        </div>
      </div>

      <div className="text-2xl font-bold text-white mb-1">{config.format(metric.value)}</div>

      {config.extra && (
        <p className="text-[11px] text-white/30 mb-2">{config.extra}</p>
      )}
      {'delta' in metric && metric.delta && (
        <p className="text-[11px] text-emerald-400/70 mb-2">{metric.delta}</p>
      )}

      {config.benchmark && (
        <div className="mb-2">
          <div className="flex items-center justify-between text-[10px] text-white/30 mb-1">
            <span>{config.benchmarkLabel}</span>
            <span>{config.benchmark}{config.suffix}</span>
          </div>
          <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all', metric.value >= config.benchmark ? 'bg-emerald-400' : 'bg-amber-400')}
              style={{ width: `${Math.min((metric.value / config.benchmark) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      <Sparkline data={metric.sparkline} color={sparkColor} />
    </div>
  )
}

function PerformanceChart() {
  return (
    <div className="p-5 rounded-xl bg-surface-100 border border-white/[0.06]">
      <h3 className="text-sm font-semibold text-white mb-1">Performance Trends</h3>
      <p className="text-[11px] text-white/30 mb-4">Open, click, and reply rates over the last 30 days</p>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={performanceTrendData} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="date"
              tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
              axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
              tickLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fill: 'rgba(255,255,255,0.25)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={35}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#16161f',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                fontSize: '12px',
                color: '#e4e4eb'
              }}
              formatter={(value) => `${value}%`}
            />
            <Line type="monotone" dataKey="openRate" name="Open Rate" stroke="#7c5cfc" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="clickRate" name="Click Rate" stroke="#34d399" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="replyRate" name="Reply Rate" stroke="#fbbf24" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-5 mt-3">
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-0.5 rounded bg-accent" /><span className="text-[10px] text-white/40">Open Rate</span></div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-0.5 rounded bg-emerald-400" /><span className="text-[10px] text-white/40">Click Rate</span></div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-0.5 rounded bg-amber-400" /><span className="text-[10px] text-white/40">Reply Rate</span></div>
      </div>
    </div>
  )
}

function FunnelVisualization() {
  const maxCount = funnelData[0].count
  return (
    <div className="p-5 rounded-xl bg-surface-100 border border-white/[0.06]">
      <h3 className="text-sm font-semibold text-white mb-1">Conversion Funnel</h3>
      <p className="text-[11px] text-white/30 mb-5">Lead progression through pipeline stages</p>
      <div className="space-y-3">
        {funnelData.map((stage, i) => {
          const widthPct = Math.max((stage.count / maxCount) * 100, 8)
          return (
            <div key={stage.stage}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[12px] text-white/70 font-medium">{stage.stage}</span>
                <span className="text-[12px] text-white font-semibold">{formatNumber(stage.count)}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-7 rounded-lg bg-white/[0.04] overflow-hidden">
                  <div
                    className="h-full rounded-lg bg-gradient-to-r from-accent/60 to-accent/30 transition-all"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
                {stage.conversion > 0 && (
                  <div className="flex items-center gap-1 shrink-0">
                    <ArrowRight className="w-3 h-3 text-white/20" />
                    <span className={cn(
                      'text-[11px] font-medium',
                      stage.benchmarkMet ? 'text-emerald-400' : 'text-amber-400'
                    )}>
                      {stage.conversion}%
                    </span>
                    {stage.benchmark && (
                      <span className="text-[10px] text-white/20">({stage.benchmark})</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function CampaignHealthSummary() {
  const campaigns = useStore(s => s.campaigns)
  const healthConfigs = {
    healthy: { dot: 'bg-emerald-400', label: 'Healthy', border: 'border-emerald-400/20' },
    attention: { dot: 'bg-amber-400', label: 'Attention', border: 'border-amber-400/20' },
    critical: { dot: 'bg-red-400', label: 'Critical', border: 'border-red-400/20' },
  }

  return (
    <div className="p-5 rounded-xl bg-surface-100 border border-white/[0.06]">
      <h3 className="text-sm font-semibold text-white mb-1">Campaign Health</h3>
      <p className="text-[11px] text-white/30 mb-4">Status of all active campaigns</p>
      <div className="space-y-2">
        {campaigns.map(c => {
          const hc = healthConfigs[c.health]
          return (
            <div key={c.id} className={cn('flex items-center justify-between p-3 rounded-lg bg-surface-200/50 border', hc.border)}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={cn('w-2 h-2 rounded-full shrink-0', hc.dot)} />
                <div className="min-w-0">
                  <p className="text-[13px] text-white/80 font-medium truncate">{c.name}</p>
                  <p className="text-[11px] text-white/30">{c.activeLeads} leads &middot; {formatPercent(c.openRate)} open</p>
                </div>
              </div>
              <div className="text-right shrink-0 ml-4">
                <p className="text-[13px] text-white font-semibold">{formatCurrency(c.pipeline)}</p>
                <p className="text-[10px] text-white/30">{c.meetingsBooked} meetings</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function DashboardView() {
  const [timeRange, setTimeRange] = useState<typeof TIME_RANGES[number]>('30d')
  const [channel, setChannel] = useState<typeof CHANNELS[number]>('All Channels')
  const [tier, setTier] = useState<typeof TIERS[number]>('All Tiers')

  return (
    <div className="flex flex-col h-full">
      {/* Page Header */}
      <header className="h-12 px-6 flex items-center justify-between border-b border-white/[0.06] bg-surface-50/50 shrink-0">
        <h1 className="text-sm font-semibold text-white/80">Dashboard</h1>
        <div className="flex items-center gap-2">
          {/* Time range pills */}
          <div className="flex items-center gap-1 bg-surface-200 rounded-lg p-0.5">
            {TIME_RANGES.map(r => (
              <button
                key={r}
                onClick={() => setTimeRange(r)}
                className={cn(
                  'px-2.5 py-1 rounded-md text-[11px] font-medium transition-all',
                  timeRange === r ? 'bg-accent text-white' : 'text-white/40 hover:text-white/60'
                )}
              >
                {r}
              </button>
            ))}
          </div>

          {/* Channel filter */}
          <div className="relative">
            <select
              value={channel}
              onChange={e => setChannel(e.target.value as typeof CHANNELS[number])}
              className="appearance-none bg-surface-200 text-[11px] text-white/60 pl-2.5 pr-6 py-1.5 rounded-lg border border-white/[0.06] cursor-pointer focus:outline-none"
            >
              {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Tier filter */}
          <div className="relative">
            <select
              value={tier}
              onChange={e => setTier(e.target.value as typeof TIERS[number])}
              className="appearance-none bg-surface-200 text-[11px] text-white/60 pl-2.5 pr-6 py-1.5 rounded-lg border border-white/[0.06] cursor-pointer focus:outline-none"
            >
              {TIERS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </header>

      {/* Active filters */}
      {(channel !== 'All Channels' || tier !== 'All Tiers') && (
        <div className="px-6 py-2 flex items-center gap-2 border-b border-white/[0.04]">
          <Filter className="w-3 h-3 text-white/30" />
          <span className="text-[10px] text-white/30">Active filters:</span>
          {channel !== 'All Channels' && (
            <button onClick={() => setChannel('All Channels')} className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-medium hover:bg-accent/20 transition-colors">
              {channel} &times;
            </button>
          )}
          {tier !== 'All Tiers' && (
            <button onClick={() => setTier('All Tiers')} className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-medium hover:bg-accent/20 transition-colors">
              {tier} &times;
            </button>
          )}
        </div>
      )}

      {/* Dashboard Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">
          {/* KPI Grid */}
          <motion.div {...fadeUp} className="grid grid-cols-3 gap-4">
            {KPI_CARDS.map(config => (
              <KpiCard key={config.key} config={config} />
            ))}
          </motion.div>

          {/* Charts Row */}
          <motion.div {...fadeUp} transition={{ duration: 0.4, delay: 0.1 }} className="grid grid-cols-2 gap-4">
            <PerformanceChart />
            <FunnelVisualization />
          </motion.div>

          {/* Campaign Health */}
          <motion.div {...fadeUp} transition={{ duration: 0.4, delay: 0.2 }}>
            <CampaignHealthSummary />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
