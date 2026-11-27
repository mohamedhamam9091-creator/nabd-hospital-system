import { FormEvent, useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { errMsg, fmtDT, ok, toLocalInput, useLoad } from '../lib'
import { Empty, ErrorBox, Field, Modal, PageHead, Spinner, STATUS, StatusBadge } from '../components/ui'
import type { Appointment, Doctor, Patient, Status } from '../types'

export default function Appointments() {
  const [filter, setFilter] = useState<'all' | Status>('all'), [open, setOpen] = useState(false), [actionErr, setActionErr] = useState('')
  const { data, loading, error, reload } = useLoad(async () => {
    let q = supabase.from('appointments').select('*,patients(full_name),doctors(full_name)').order('appointment_date', { ascending: false })
    if (filter !== 'all') q = q.eq('status', filter)
    return ok(await q) as unknown as Appointment[]
  }, [filter])

  async function setStatus(id: number, status: Status) {
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id)
    setActionErr(error ? errMsg(error) : ''); reload()
  }
  async function remove(id: number) {
    if (!confirm('حذف هذا الموعد؟')) return
    const { error } = await supabase.from('appointments').delete().eq('id', id)
    setActionErr(error ? errMsg(error) : ''); if (!error) reload()
  }
  const tabs: ['all' | Status, string][] = [['all', 'الكل'], ['scheduled', 'مجدول'], ['completed', 'مكتمل'], ['cancelled', 'ملغي']]
  return (
    <>
      <PageHead title="المواعيد" sub="احجز موعداً وتابع حالته." action={<button className="btn btn-p" onClick={() => setOpen(true)}><Plus size={18} />حجز موعد</button>} />
      <div className="panel">
        <div className="mb-5 flex flex-wrap gap-2" role="tablist">{tabs.map(([k, l]) => <button key={k} role="tab" aria-selected={filter === k} onClick={() => setFilter(k)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${filter === k ? 'bg-brand text-onbrand' : 'bg-soft text-mute hover:text-ink'}`}>{l}</button>)}</div>
        {actionErr && <div className="mb-4"><ErrorBox msg={actionErr} /></div>}
        {loading ? <Spinner /> : error ? <ErrorBox msg={error} retry={reload} /> : !data?.length ? <Empty text="لا توجد مواعيد في هذا التصنيف." /> : (
          <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>المريض</th><th>الطبيب</th><th>الموعد</th><th>ملاحظات</th><th>الحالة</th><th /></tr></thead>
            <tbody>{data.map(a => <tr key={a.id}>
              <td className="font-medium">{a.patients?.full_name ?? '—'}</td><td>{a.doctors?.full_name ?? '—'}</td><td className="whitespace-nowrap">{fmtDT(a.appointment_date)}</td>
              <td className="max-w-48 truncate text-mute" title={a.notes ?? ''}>{a.notes || '—'}</td>
              <td><div className="flex items-center gap-2"><StatusBadge s={a.status} />
                <select className="rounded-lg border border-line bg-surface px-2 py-1 text-xs" value={a.status} onChange={e => setStatus(a.id, e.target.value as Status)} aria-label="تغيير الحالة">
                  {(Object.keys(STATUS) as Status[]).map(s => <option key={s} value={s}>{STATUS[s].t}</option>)}</select></div></td>
              <td className="text-end"><button className="icon-btn hover:!text-danger" onClick={() => remove(a.id)} aria-label="حذف"><Trash2 size={16} /></button></td>
            </tr>)}</tbody></table></div>)}
      </div>
      {open && <BookForm onClose={() => setOpen(false)} onSaved={() => { setOpen(false); reload() }} />}
    </>
  )
}

function BookForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const opts = useLoad(async () => {
    const [p, d] = await Promise.all([supabase.from('patients').select('id,full_name').order('full_name'), supabase.from('doctors').select('id,full_name,specialty').order('full_name')])
    return { p: ok(p) as Patient[], d: ok(d) as Doctor[] }
  })
  const [f, setF] = useState({ patient_id: '', doctor_id: '', when: toLocalInput(), notes: '' }), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.from('appointments').insert({ patient_id: +f.patient_id, doctor_id: +f.doctor_id, appointment_date: new Date(f.when).toISOString(), status: 'scheduled', notes: f.notes.trim() || null })
    if (error) { setErr(errMsg(error)); setBusy(false) } else onSaved()
  }
  return (
    <Modal title="حجز موعد جديد" onClose={onClose}>
      {opts.loading ? <Spinner /> : opts.error ? <ErrorBox msg={opts.error} retry={opts.reload} /> : !opts.data!.p.length || !opts.data!.d.length ? <Empty text="أضف مريضاً وطبيباً واحداً على الأقل قبل حجز موعد." /> : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="المريض"><select className="inp" required value={f.patient_id} onChange={e => setF({ ...f, patient_id: e.target.value })}><option value="">اختر المريض</option>{opts.data!.p.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select></Field>
          <Field label="الطبيب"><select className="inp" required value={f.doctor_id} onChange={e => setF({ ...f, doctor_id: e.target.value })}><option value="">اختر الطبيب</option>{opts.data!.d.map(d => <option key={d.id} value={d.id}>{d.full_name}{d.specialty ? ` - ${d.specialty}` : ''}</option>)}</select></Field>
          <Field label="تاريخ ووقت الموعد"><input className="inp" type="datetime-local" required value={f.when} onChange={e => setF({ ...f, when: e.target.value })} /></Field>
          <Field label="ملاحظات"><textarea className="inp" rows={3} value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
          {err && <ErrorBox msg={err} />}
          <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-g" onClick={onClose}>إلغاء</button>
            <button className="btn btn-p min-w-28" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'احجز'}</button></div>
        </form>)}
    </Modal>
  )
}
