import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

export function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}K`
  return `$${n}`
}

export function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`
}

export function relativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return `${Math.floor(days / 7)}w ago`
}

export function getScoreBadge(score: number): { label: string; color: string } {
  if (score >= 80) return { label: 'Hot', color: 'text-red-400 bg-red-400/10 border-red-400/20' }
  if (score >= 50) return { label: 'Warm', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' }
  return { label: 'Cold', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' }
}

export function getHealthColor(health: 'healthy' | 'attention' | 'critical'): string {
  if (health === 'healthy') return 'text-emerald-400'
  if (health === 'attention') return 'text-amber-400'
  return 'text-red-400'
}

export function getHealthDot(health: 'healthy' | 'attention' | 'critical'): string {
  if (health === 'healthy') return 'bg-emerald-400'
  if (health === 'attention') return 'bg-amber-400'
  return 'bg-red-400'
}
