'use client'
import { create } from 'zustand'
import { leads as mockLeads, campaigns as mockCampaigns, accounts as mockAccounts, type Lead, type Campaign, type Account } from './mock-data'

export interface ImportEvent {
  type: 'csv' | 'hubspot' | 'capture'
  data?: {
    listCount?: number
    leadCount?: number
    month?: string
  }
}

interface AppState {
  leads: Lead[]
  campaigns: Campaign[]
  accounts: Account[]

  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void

  csvModalOpen: boolean
  setCsvModalOpen: (open: boolean) => void

  hubspotModalOpen: boolean
  setHubspotModalOpen: (open: boolean) => void

  leadCaptureModalOpen: boolean
  setLeadCaptureModalOpen: (open: boolean) => void

  importEvent: ImportEvent | null
  setImportEvent: (event: ImportEvent | null) => void
}

export const useStore = create<AppState>((set) => ({
  leads: mockLeads,
  campaigns: mockCampaigns,
  accounts: mockAccounts,

  sidebarCollapsed: false,
  setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

  csvModalOpen: false,
  setCsvModalOpen: (open) => set({ csvModalOpen: open }),

  hubspotModalOpen: false,
  setHubspotModalOpen: (open) => set({ hubspotModalOpen: open }),

  leadCaptureModalOpen: false,
  setLeadCaptureModalOpen: (open) => set({ leadCaptureModalOpen: open }),

  importEvent: null,
  setImportEvent: (event) => set({ importEvent: event }),
}))
