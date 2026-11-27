import { FormEvent, useEffect, useState } from 'react'
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { ageOf, errMsg, fmtDate, ok, useLoad } from '../lib'
import { Empty, ErrorBox, Field, Modal, PageHead, Spinner } from '../components/ui'
import type { Patient } from '../types'

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const blank = { full_name: '', phone: '', date_of_birth: '', gender: '', blood_type: '' }

export default function Patients() {
  const [q, setQ] = useState(''), [dq, setDq] = useState('')
  const [edit, setEdit] = useState<Patient | 'new' | null>(null)
  const [actionErr, setActionErr] = useState('')
  useEffect(() => { const t = setTimeout(() => setDq(q.trim().replace(/[,()%]/g, '')), 300); return () => clearTimeout(t) }, [q])

  const { data, loading, error, reload } = useLoad(async () => {
    let query = supabase.from('patients').select('*').order('created_at', { ascending: false })
    if (dq) query = query.or(`full_name.ilike.%${dq}%,phone.ilike.%${dq}%`)
    return ok(await query) as Patient[]
  }, [dq])

  async function remove(p: Patient) {
    if (!confirm(`حذف المريض "${p.full_name}" نهائياً؟`)) return
    const { error } = await supabase.from('patients').delete().eq('id', p.id)
    setActionErr(error ? errMsg(error) : ''); if (!error) reload()
  }
  return (
    <>
      <PageHead title="المرضى" sub="ابحث بالاسم أو رقم الهاتف، وعدّل أو احذف أي ملف." action={<button className="btn btn-p" onClick={() => setEdit('new')}><Plus size={18} />مريض جديد</button>} />
      <div className="panel">
        <div className="relative mb-5 max-w-sm"><Search size={18} className="pointer-events-none absolute start-3.5 top-3 text-mute" />
          <input className="inp ps-10" placeholder="ابحث بالاسم أو الهاتف" value={q} onChange={e => setQ(e.target.value)} aria-label="بحث" /></div>
        {actionErr && <div className="mb-4"><ErrorBox msg={actionErr} /></div>}
        {loading ? <Spinner /> : error ? <ErrorBox msg={error} retry={reload} /> : !data?.length ? <Empty text={dq ? 'لا يوجد مريض يطابق بحثك.' : 'لم تضف أي مريض بعد.'} /> : (
          <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>الاسم</th><th>الهاتف</th><th>العمر</th><th>النوع</th><th>الفصيلة</th><th>تاريخ التسجيل</th><th /></tr></thead>
            <tbody>{data.map(p => <tr key={p.id}>
              <td className="font-medium">{p.full_name}</td><td dir="ltr" className="text-end">{p.phone || '—'}</td>
              <td>{ageOf(p.date_of_birth) ?? '—'}</td><td>{p.gender || '—'}</td><td dir="ltr" className="text-end font-medium">{p.blood_type || '—'}</td><td>{fmtDate(p.created_at)}</td>
              <td className="whitespace-nowrap text-end"><button className="icon-btn" onClick={() => setEdit(p)} aria-label="تعديل"><Pencil size={16} /></button>
                <button className="icon-btn hover:!text-danger" onClick={() => remove(p)} aria-label="حذف"><Trash2 size={16} /></button></td>
            </tr>)}</tbody></table></div>)}
      </div>
      {edit && <PatientForm patient={edit === 'new' ? null : edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload() }} />}
    </>
  )
}

function PatientForm({ patient, onClose, onSaved }: { patient: Patient | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(patient ? { full_name: patient.full_name, phone: patient.phone ?? '', date_of_birth: patient.date_of_birth ?? '', gender: patient.gender ?? '', blood_type: patient.blood_type ?? '' } : blank)
  const [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const set = (k: keyof typeof blank) => (e: any) => setF({ ...f, [k]: e.target.value })
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const row = { full_name: f.full_name.trim(), phone: f.phone.trim() || null, date_of_birth: f.date_of_birth || null, gender: f.gender || null, blood_type: f.blood_type || null }
    const { error } = patient ? await supabase.from('patients').update(row).eq('id', patient.id) : await supabase.from('patients').insert(row)
    if (error) { setErr(errMsg(error)); setBusy(false) } else onSaved()
  }
  return (
    <Modal title={patient ? 'تعديل بيانات المريض' : 'إضافة مريض جديد'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="الاسم بالكامل"><input className="inp" required value={f.full_name} onChange={set('full_name')} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="رقم الهاتف"><input className="inp" dir="ltr" inputMode="tel" value={f.phone} onChange={set('phone')} /></Field>
          <Field label="تاريخ الميلاد"><input className="inp" type="date" max={new Date().toISOString().slice(0, 10)} value={f.date_of_birth} onChange={set('date_of_birth')} /></Field>
          <Field label="النوع"><select className="inp" value={f.gender} onChange={set('gender')}><option value="">غير محدد</option><option>ذكر</option><option>أنثى</option></select></Field>
          <Field label="فصيلة الدم"><select className="inp" dir="ltr" value={f.blood_type} onChange={set('blood_type')}><option value="">غير محدد</option>{BLOOD.map(b => <option key={b}>{b}</option>)}</select></Field>
        </div>
        {err && <ErrorBox msg={err} />}
        <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-g" onClick={onClose}>إلغاء</button>
          <button className="btn btn-p min-w-28" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'حفظ'}</button></div>
      </form>
    </Modal>
  )
}
