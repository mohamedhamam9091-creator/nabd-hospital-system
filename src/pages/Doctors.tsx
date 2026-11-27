import { FormEvent, useState } from 'react'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { errMsg, ok, useLoad } from '../lib'
import { Empty, ErrorBox, Field, Modal, PageHead, Spinner } from '../components/ui'
import type { Doctor } from '../types'

export default function Doctors() {
  const [open, setOpen] = useState(false), [actionErr, setActionErr] = useState('')
  const { data, loading, error, reload } = useLoad(async () => ok(await supabase.from('doctors').select('*').order('full_name')) as Doctor[])
  async function remove(d: Doctor) {
    if (!confirm(`حذف الدكتور "${d.full_name}"؟`)) return
    const { error } = await supabase.from('doctors').delete().eq('id', d.id)
    setActionErr(error ? errMsg(error) : ''); if (!error) reload()
  }
  return (
    <>
      <PageHead title="الأطباء" sub="هيئة الأطباء وتخصصاتهم." action={<button className="btn btn-p" onClick={() => setOpen(true)}><Plus size={18} />طبيب جديد</button>} />
      <div className="panel">
        {actionErr && <div className="mb-4"><ErrorBox msg={actionErr} /></div>}
        {loading ? <Spinner /> : error ? <ErrorBox msg={error} retry={reload} /> : !data?.length ? <Empty text="لم تضف أي طبيب بعد." /> : (
          <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>الاسم</th><th>التخصص</th><th>الهاتف</th><th /></tr></thead>
            <tbody>{data.map(d => <tr key={d.id}>
              <td><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-soft font-display text-sm font-semibold text-brand">{d.full_name.trim().charAt(0)}</span><span className="font-medium">{d.full_name}</span></div></td>
              <td>{d.specialty || '—'}</td><td dir="ltr" className="text-end">{d.phone || '—'}</td>
              <td className="text-end"><button className="icon-btn hover:!text-danger" onClick={() => remove(d)} aria-label="حذف"><Trash2 size={16} /></button></td>
            </tr>)}</tbody></table></div>)}
      </div>
      {open && <DoctorForm onClose={() => setOpen(false)} onSaved={() => { setOpen(false); reload() }} />}
    </>
  )
}

function DoctorForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ full_name: '', specialty: '', phone: '' }), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.from('doctors').insert({ full_name: f.full_name.trim(), specialty: f.specialty.trim() || null, phone: f.phone.trim() || null })
    if (error) { setErr(errMsg(error)); setBusy(false) } else onSaved()
  }
  return (
    <Modal title="إضافة طبيب جديد" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="اسم الدكتور"><input className="inp" required value={f.full_name} onChange={e => setF({ ...f, full_name: e.target.value })} /></Field>
        <Field label="التخصص"><input className="inp" placeholder="مثال: قلب وأوعية دموية" value={f.specialty} onChange={e => setF({ ...f, specialty: e.target.value })} /></Field>
        <Field label="رقم الهاتف"><input className="inp" dir="ltr" inputMode="tel" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></Field>
        {err && <ErrorBox msg={err} />}
        <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-g" onClick={onClose}>إلغاء</button>
          <button className="btn btn-p min-w-28" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'حفظ'}</button></div>
      </form>
    </Modal>
  )
}
