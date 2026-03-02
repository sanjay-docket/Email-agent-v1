'use client'
import { useStore } from '@/lib/store'
import Sidebar from './Sidebar'
import DataSourceModals from '@/components/shared/DataSourceModals'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed, setSidebarCollapsed } = useStore()

  return (
    <div className="h-screen overflow-hidden bg-surface flex">
      <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(!sidebarCollapsed)} />
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
      <DataSourceModals />
    </div>
  )
}
