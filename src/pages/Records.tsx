import { FormEvent, useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { supabase } from '../supabaseClient'
import { ageOf, errMsg, fmtDate, fmtDT, ok, useLoad } from '../lib'
import { Empty, ErrorBox, Field, Modal, PageHead, Spinner } from '../components/ui'
import type { Appointment, MedicalRecord, Patient } from '../types'

export default function Records() {
  const [pid, setPid] = useState(''), [open, setOpen] = useState(false)
  const pts = useLoad(async () => ok(await supabase.from('patients').select('*').order('full_name')) as Patient[])
  const recs = useLoad(async () => {
    let q = supabase.from('medical_records').select('*,patients(full_name),doctors(full_name,specialty)').order('created_at', { ascending: false })
    q = pid ? q.eq('patient_id', +pid) : q.limit(30)
    return ok(await q) as unknown as MedicalRecord[]
  }, [pid])
  const p = pts.data?.find(x => String(x.id) === pid)

  return (
    <>
      <PageHead title="السجلات الطبية" sub="التشخيصات والروشتات، مرتبة من الأحدث." action={<button className="btn btn-p" onClick={() => setOpen(true)}><Plus size={18} />تشخيص وروشتة</button>} />
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <select className="inp max-w-xs" value={pid} onChange={e => setPid(e.target.value)} aria-label="اختر المريض"><option value="">كل المرضى (آخر 30 سجل)</option>{pts.data?.map(x => <option key={x.id} value={x.id}>{x.full_name}</option>)}</select>
        {p && <div className="text-sm text-mute">{[p.gender, ageOf(p.date_of_birth) != null ? `${ageOf(p.date_of_birth)} سنة` : '', p.blood_type && `فصيلة ${p.blood_type}`, p.phone].filter(Boolean).join(' ، ')}</div>}
      </div>
      {pts.error && <div className="mb-4"><ErrorBox msg={pts.error} retry={pts.reload} /></div>}
      {recs.loading ? <Spinner /> : recs.error ? <ErrorBox msg={recs.error} retry={recs.reload} /> : !recs.data?.length ? <div className="panel"><Empty text={pid ? 'لا يوجد سجل طبي لهذا المريض بعد.' : 'لا توجد سجلات طبية بعد.'} /></div> : (
        <div className="grid gap-5 md:grid-cols-2">
          {recs.data.map(r => (
            <article key={r.id} className="panel relative border-s-4 border-brand">
              <header className="mb-4 flex items-start justify-between gap-3">
                <div><h3 className="text-base font-semibold">{r.patients?.full_name}</h3><p className="text-xs text-mute">{r.doctors?.full_name}{r.doctors?.specialty ? ` - ${r.doctors.specialty}` : ''}</p></div>
                <time className="whitespace-nowrap text-xs text-mute">{fmtDate(r.created_at)}</time>
              </header>
              <h4 className="mb-1 text-xs font-medium text-mute">التشخيص</h4>
              <p className="mb-4 whitespace-pre-wrap leading-7">{r.diagnosis || '—'}</p>
              <div className="rounded-xl bg-soft p-4"><div className="mb-1 flex items-baseline gap-2"><span className="font-display text-2xl font-bold italic text-brand" dir="ltr">Rx</span><span className="text-xs text-mute">الروشتة</span></div>
                <p className="whitespace-pre-wrap font-rx text-lg leading-9">{r.prescription || '—'}</p></div>
            </article>))}
        </div>)}
      {open && <RecordForm initialPatient={pid} patients={pts.data ?? []} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); recs.reload() }} />}
    </>
  )
}

function RecordForm({ initialPatient, patients, onClose, onSaved }: { initialPatient: string; patients: Patient[]; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ patient_id: initialPatient, appointment_id: '', diagnosis: '', prescription: '' }), [busy, setBusy] = useState(false), [err, setErr] = useState('')
  const apps = useLoad(async () => !f.patient_id ? [] : ok(await supabase.from('appointments').select('id,doctor_id,appointment_date,doctors(full_name)').eq('patient_id', +f.patient_id).order('appointment_date', { ascending: false })) as unknown as Appointment[], [f.patient_id])

  async function submit(e: FormEvent) {
    e.preventDefault(); setErr('')
    const ap = apps.data?.find(a => String(a.id) === f.appointment_id)
    if (!ap) return setErr('اختر الموعد المرتبط بهذا السجل.')
    setBusy(true)
    const { error } = await supabase.from('medical_records').insert({ appointment_id: ap.id, patient_id: +f.patient_id, doctor_id: ap.doctor_id, diagnosis: f.diagnosis.trim(), prescription: f.prescription.trim() || null })
    if (error) { setErr(errMsg(error)); setBusy(false) } else onSaved()
  }
  return (
    <Modal title="إضافة تشخيص وروشتة" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="المريض"><select className="inp" required value={f.patient_id} onChange={e => setF({ ...f, patient_id: e.target.value, appointment_id: '' })}><option value="">اختر المريض</option>{patients.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}</select></Field>
        <Field label="الموعد (يحدد الطبيب تلقائياً)">
          <select className="inp" required disabled={!f.patient_id || apps.loading} value={f.appointment_id} onChange={e => setF({ ...f, appointment_id: e.target.value })}>
            <option value="">{apps.loading ? 'جاري التحميل...' : apps.data?.length === 0 ? 'لا توجد مواعيد لهذا المريض' : 'اختر الموعد'}</option>
            {apps.data?.map(a => <option key={a.id} value={a.id}>{fmtDT(a.appointment_date)} مع {a.doctors?.full_name}</option>)}</select></Field>
        {apps.error && <ErrorBox msg={apps.error} retry={apps.reload} />}
        <Field label="التشخيص"><textarea className="inp" rows={3} required value={f.diagnosis} onChange={e => setF({ ...f, diagnosis: e.target.value })} /></Field>
        <Field label="الروشتة"><textarea className="inp font-rx text-base" rows={4} placeholder="اسم الدواء، الجرعة، المدة" value={f.prescription} onChange={e => setF({ ...f, prescription: e.target.value })} /></Field>
        {err && <ErrorBox msg={err} />}
        <div className="flex justify-end gap-2 pt-2"><button type="button" className="btn btn-g" onClick={onClose}>إلغاء</button>
          <button className="btn btn-p min-w-28" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : 'حفظ السجل'}</button></div>
      </form>
    </Modal>
  )
}
