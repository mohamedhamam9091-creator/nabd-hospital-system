import { supabase } from '../supabaseClient'
import { useAuth } from '../auth'
import { fmtDT, ok, useLoad } from '../lib'
import { Empty, ErrorBox, Spinner, StatusBadge } from '../components/ui'
import type { Appointment } from '../types'

const count = async (t: string, f?: (q: any) => any) => {
  let q: any = supabase.from(t).select('*', { count: 'exact', head: true }); if (f) q = f(q)
  const { count, error } = await q; if (error) throw error; return count ?? 0
}

export default function Dashboard() {
  const { session } = useAuth()
  const { data, loading, error, reload } = useLoad(async () => {
    const s = new Date(); s.setHours(0, 0, 0, 0); const e = new Date(s); e.setDate(e.getDate() + 1)
    const [p, d, t, r, latest] = await Promise.all([
      count('patients'), count('doctors'),
      count('appointments', q => q.gte('appointment_date', s.toISOString()).lt('appointment_date', e.toISOString())),
      count('medical_records'),
      supabase.from('appointments').select('id,appointment_date,status,patients(full_name),doctors(full_name)').order('appointment_date', { ascending: false }).limit(8),
    ])
    return { p, d, t, r, latest: ok(latest) as unknown as Appointment[] }
  })
  const name = session?.user.email?.split('@')[0]
  const today = new Date().toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })

  if (loading) return <Spinner />
  if (error || !data) return <ErrorBox msg={error} retry={reload} />
  const vitals = [
    { l: 'مريض مسجل', v: data.p, c: '#5EEAD4' }, { l: 'طبيب', v: data.d, c: '#7DD3FC' },
    { l: 'موعد اليوم', v: data.t, c: '#FCD34D' }, { l: 'سجل طبي', v: data.r, c: '#FDA4AF' },
  ]
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-semibold sm:text-3xl">أهلاً {name}</h1><p className="mt-1 text-sm text-mute">{today}</p></div>
      <section className="overflow-hidden rounded-3xl bg-[#08202b] text-white" aria-label="مؤشرات المستشفى">
        <div className="grid grid-cols-2 lg:grid-cols-4">
          {vitals.map((x, i) => (
            <div key={x.l} className={`p-6 ${i % 2 ? 'border-s border-white/10' : ''} ${i > 1 ? 'border-t border-white/10' : ''} lg:border-t-0 ${i ? 'lg:border-s' : ''}`}>
              <div className="text-sm text-white/60">{x.l}</div>
              <div className="mt-2 font-display text-5xl font-bold tabular-nums sm:text-6xl" style={{ color: x.c }}>{x.v.toLocaleString('en')}</div>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 1520 80" preserveAspectRatio="none" className="h-14 w-full opacity-80" aria-hidden>
          <path pathLength={100} className="trace" vectorEffect="non-scaling-stroke" fill="none" stroke="#5EEAD4" strokeWidth="2" strokeLinejoin="round"
            d={'M0 40' + 'h50l8-8 8 8h20l6 8 10-40 10 52 8-20h30l10-8 10 8h20'.repeat(8)} />
        </svg>
      </section>
      <section className="panel">
        <h2 className="mb-4 text-lg font-semibold">آخر المواعيد</h2>
        {data.latest.length === 0 ? <Empty text="لا توجد مواعيد بعد. احجز أول موعد من صفحة المواعيد." /> : (
          <div className="overflow-x-auto"><table className="tbl"><thead><tr><th>المريض</th><th>الطبيب</th><th>الموعد</th><th>الحالة</th></tr></thead>
            <tbody>{data.latest.map(a => <tr key={a.id}><td className="font-medium">{a.patients?.full_name ?? '—'}</td><td>{a.doctors?.full_name ?? '—'}</td><td>{fmtDT(a.appointment_date)}</td><td><StatusBadge s={a.status} /></td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  )
}
