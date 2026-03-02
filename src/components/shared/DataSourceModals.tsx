'use client'
import { useState } from 'react'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { X, Upload, FileSpreadsheet, Check, Link, UserPlus, Users, MessageSquare, ChevronRight } from 'lucide-react'
import { hubspotLists, leadCaptures } from '@/lib/mock-data'

function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg mx-4 bg-surface-100 rounded-2xl border border-white/[0.06] shadow-2xl max-h-[80vh] overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  )
}

function CsvModal() {
  const { csvModalOpen, setCsvModalOpen, setImportEvent } = useStore()
  const [dragging, setDragging] = useState(false)

  const handleUpload = () => {
    setCsvModalOpen(false)
    setImportEvent({ type: 'csv' })
  }

  return (
    <Modal open={csvModalOpen} onClose={() => setCsvModalOpen(false)}>
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-white">Upload CSV</h3>
        </div>
        <button onClick={() => setCsvModalOpen(false)} className="p-1 rounded-md hover:bg-white/[0.04]">
          <X className="w-4 h-4 text-white/40" />
        </button>
      </div>
      <div className="p-4">
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleUpload() }}
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer',
            dragging ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-white/20'
          )}
          onClick={handleUpload}
        >
          <Upload className="w-8 h-8 text-white/20 mx-auto mb-3" />
          <p className="text-sm text-white/60 mb-1">Drag and drop your CSV file here</p>
          <p className="text-xs text-white/30">or click to browse &bull; CSV, XLSX supported</p>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-surface-200 border border-white/[0.04]">
          <p className="text-[11px] text-white/40 mb-2">Expected columns:</p>
          <div className="flex flex-wrap gap-1.5">
            {['Email', 'First Name', 'Last Name', 'Company', 'Title', 'Phone'].map(col => (
              <span key={col} className="px-2 py-0.5 rounded-md bg-white/[0.04] text-[11px] text-white/50">{col}</span>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}

function HubspotModal() {
  const { hubspotModalOpen, setHubspotModalOpen, setImportEvent } = useStore()
  const [selectedLists, setSelectedLists] = useState<string[]>([])

  const toggleList = (id: string) => {
    setSelectedLists(prev => prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id])
  }

  const handleImport = () => {
    const totalLeads = hubspotLists.filter(l => selectedLists.includes(l.id)).reduce((sum, l) => sum + l.leadCount, 0)
    setHubspotModalOpen(false)
    setImportEvent({ type: 'hubspot', data: { listCount: selectedLists.length, leadCount: totalLeads } })
    setSelectedLists([])
  }

  return (
    <Modal open={hubspotModalOpen} onClose={() => setHubspotModalOpen(false)}>
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <Link className="w-4 h-4 text-orange-400" />
          <h3 className="text-sm font-semibold text-white">HubSpot Lists</h3>
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-400/10 text-[10px] text-emerald-400">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Connected
          </span>
        </div>
        <button onClick={() => setHubspotModalOpen(false)} className="p-1 rounded-md hover:bg-white/[0.04]">
          <X className="w-4 h-4 text-white/40" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
        {hubspotLists.map(list => (
          <button
            key={list.id}
            onClick={() => toggleList(list.id)}
            className={cn(
              'w-full flex items-center gap-3 p-3 rounded-lg transition-all text-left',
              selectedLists.includes(list.id) ? 'bg-accent/10 border border-accent/20' : 'hover:bg-white/[0.03] border border-transparent'
            )}
          >
            <div className={cn(
              'w-4 h-4 rounded border flex items-center justify-center transition-all',
              selectedLists.includes(list.id) ? 'bg-accent border-accent' : 'border-white/20'
            )}>
              {selectedLists.includes(list.id) && <Check className="w-3 h-3 text-white" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white/80">{list.name}</p>
              <p className="text-[11px] text-white/30">{list.type} &bull; Updated {list.lastUpdated.toLocaleDateString()}</p>
            </div>
            <span className="text-xs text-white/40 font-medium">{list.leadCount.toLocaleString()}</span>
          </button>
        ))}
      </div>
      {selectedLists.length > 0 && (
        <div className="p-4 border-t border-white/[0.06]">
          <button
            onClick={handleImport}
            className="w-full py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors"
          >
            Import {selectedLists.length} list{selectedLists.length > 1 ? 's' : ''} ({hubspotLists.filter(l => selectedLists.includes(l.id)).reduce((sum, l) => sum + l.leadCount, 0).toLocaleString()} leads)
          </button>
        </div>
      )}
    </Modal>
  )
}

function LeadCaptureModal() {
  const { leadCaptureModalOpen, setLeadCaptureModalOpen, setImportEvent } = useStore()

  const handleImport = (month: string, total: number) => {
    setLeadCaptureModalOpen(false)
    setImportEvent({ type: 'capture', data: { month, leadCount: total } })
  }

  return (
    <Modal open={leadCaptureModalOpen} onClose={() => setLeadCaptureModalOpen(false)}>
      <div className="flex items-center justify-between p-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Lead Captures</h3>
          <span className="text-[11px] text-white/30">Last 3 months</span>
        </div>
        <button onClick={() => setLeadCaptureModalOpen(false)} className="p-1 rounded-md hover:bg-white/[0.04]">
          <X className="w-4 h-4 text-white/40" />
        </button>
      </div>
      <div className="p-4 space-y-2">
        {leadCaptures.map((capture) => (
          <div key={capture.month} className="p-3 rounded-lg bg-surface-200 border border-white/[0.04] flex items-center gap-3">
            <div className="flex-1">
              <p className="text-sm font-medium text-white/80">{capture.month}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-[11px] text-white/40">
                  <Users className="w-3 h-3" /> {capture.forms} forms
                </span>
                <span className="flex items-center gap-1 text-[11px] text-white/40">
                  <MessageSquare className="w-3 h-3" /> {capture.agentConversations} conversations
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-white/80">{capture.total}</p>
              <p className="text-[10px] text-white/30">total leads</p>
            </div>
            <button
              onClick={() => handleImport(capture.month, capture.total)}
              className="p-2 rounded-lg hover:bg-white/[0.04] transition-colors"
            >
              <ChevronRight className="w-4 h-4 text-white/30" />
            </button>
          </div>
        ))}
      </div>
    </Modal>
  )
}

export default function DataSourceModals() {
  return (
    <>
      <CsvModal />
      <HubspotModal />
      <LeadCaptureModal />
    </>
  )
}
