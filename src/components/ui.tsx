import { ReactNode, useEffect } from 'react'
import { AlertTriangle, Loader2, X } from 'lucide-react'
import type { Status } from '../types'

export const Spinner = () => <div className="flex justify-center py-16" role="status" aria-label="جاري التحميل"><Loader2 className="animate-spin text-brand" size={28} /></div>

export const ErrorBox = ({ msg, retry }: { msg: string; retry?: () => void }) => (
  <div className="flex items-start gap-3 rounded-xl border border-danger/40 p-4 text-sm text-danger" role="alert">
    <AlertTriangle size={18} className="mt-0.5 shrink-0" />
    <div className="flex-1">{msg}</div>
    {retry && <button className="font-medium underline" onClick={retry}>إعادة المحاولة</button>}
  </div>
)

export const Empty = ({ text }: { text: string }) => <div className="py-14 text-center text-sm text-mute">{text}</div>

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-mute">{sub}</p>}</div>
      {action}
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div className="pop max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-surface p-6 sm:rounded-3xl" role="dialog" aria-modal="true" aria-label={title}>
        <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">{title}</h2><button className="icon-btn" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  )
}

export const Field = ({ label, children }: { label: string; children: ReactNode }) => <label className="block"><span className="lbl">{label}</span>{children}</label>

export const STATUS: Record<Status, { t: string; c: string }> = {
  scheduled: { t: 'مجدول', c: '#2F7FD1' }, completed: { t: 'مكتمل', c: '#2E9D6B' }, cancelled: { t: 'ملغي', c: '#D2495F' },
}
export const StatusBadge = ({ s }: { s: Status }) => (
  <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium" style={{ color: STATUS[s]?.c, background: `color-mix(in srgb, ${STATUS[s]?.c} 14%, transparent)` }}>
    <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS[s]?.c }} />{STATUS[s]?.t ?? s}
  </span>
)
