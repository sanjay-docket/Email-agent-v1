'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  Zap, Bot, LayoutDashboard, Mail, Building2, Activity,
  ChevronsLeft, ChevronsRight
} from 'lucide-react'

const AGENT_NAME = 'Nexus'

const NAV_ITEMS = [
  { href: '/', label: 'Email Agent', icon: Bot },
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/campaigns', label: 'Manage Campaigns', icon: Mail },
  { href: '/accounts', label: 'Accounts', icon: Building2 },
  { href: '/activity', label: 'Live Activity', icon: Activity },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'h-screen flex flex-col shrink-0 bg-surface-50 border-r border-white/[0.06] transition-all duration-200',
        collapsed ? 'w-16' : 'w-[240px]'
      )}
    >
      {/* Logo */}
      <div className={cn('h-14 flex items-center shrink-0 border-b border-white/[0.06]', collapsed ? 'justify-center px-0' : 'px-5')}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-accent" />
          </div>
          {!collapsed && (
            <div>
              <h1 className="text-sm font-semibold text-white leading-tight">Docket</h1>
              <p className="text-[10px] text-white/30">Email Agent</p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-lg transition-all group',
                collapsed ? 'justify-center px-0 py-2.5' : 'px-3 py-2.5',
                active
                  ? 'bg-accent/10 text-accent'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/[0.04]'
              )}
              title={collapsed ? label : undefined}
            >
              <Icon className={cn('w-[18px] h-[18px] shrink-0', active ? 'text-accent' : 'text-white/40 group-hover:text-white/60')} />
              {!collapsed && (
                <span className={cn('text-[13px] font-medium truncate', active ? 'text-accent' : '')}>{label}</span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* Bottom section */}
      <div className="px-2 pb-3 space-y-2 shrink-0">
        {/* Agent status */}
        <div className={cn(
          'flex items-center gap-2 rounded-lg py-2',
          collapsed ? 'justify-center px-0' : 'px-3'
        )}>
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          {!collapsed && (
            <span className="text-[11px] text-emerald-400/80 font-medium">{AGENT_NAME} Active</span>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className={cn(
            'flex items-center gap-2 rounded-lg py-2 text-white/30 hover:text-white/50 hover:bg-white/[0.04] transition-all w-full',
            collapsed ? 'justify-center px-0' : 'px-3'
          )}
        >
          {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
          {!collapsed && <span className="text-[12px]">Collapse</span>}
        </button>
      </div>
    </aside>
  )
}
