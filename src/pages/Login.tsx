import { FormEvent, useState } from 'react'
import { Loader2, Moon, Sun } from 'lucide-react'
import { isConfigured, supabase } from '../supabaseClient'
import { errMsg } from '../lib'
import { ErrorBox, Field } from '../components/ui'
import { Logo } from '../App'

export default function Login({ dark, toggleDark }: { dark: boolean; toggleDark: () => void }) {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false), [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error) setError(errMsg(error))
    setBusy(false)
  }
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#08202b] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3"><Logo size={36} /><span className="font-display text-2xl font-bold">نبض</span></div>
        <div>
          <h1 className="font-display text-5xl font-bold leading-[1.25]">كل مريض له نبض،<br />وكل نبض له ملف.</h1>
          <p className="mt-5 max-w-sm leading-8 text-white/60">مواعيد، تشخيصات، وروشتات في مكان واحد، تتابعها لحظة بلحظة.</p>
        </div>
        <svg viewBox="0 0 1520 80" preserveAspectRatio="none" className="h-20 w-full" aria-hidden>
          <path pathLength={100} className="trace" vectorEffect="non-scaling-stroke" fill="none" stroke="#5EEAD4" strokeWidth="2.5" strokeLinejoin="round"
            d={'M0 40' + 'h50l8-8 8 8h20l6 8 10-40 10 52 8-20h30l10-8 10 8h20'.repeat(8)} />
        </svg>
      </section>
      <section className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-5">
          <button type="button" className="icon-btn" onClick={toggleDark} aria-label="تبديل الوضع">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          <div><h2 className="text-3xl font-semibold">تسجيل الدخول</h2><p className="mt-2 text-sm text-mute">ادخل ببريدك المسجل في النظام.</p></div>
          {!isConfigured && <ErrorBox msg="مفاتيح Supabase غير موجودة. أنشئ ملف .env وضع فيه VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY ثم أعد تشغيل المشروع." />}
          <Field label="البريد الإلكتروني"><input className="inp" type="email" dir="ltr" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></Field>
          <Field label="كلمة المرور"><input className="inp" type="password" dir="ltr" required autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} /></Field>
          {error && <ErrorBox msg={error} />}
          <button className="btn btn-p w-full py-3" disabled={busy || !isConfigured}>{busy ? <Loader2 size={18} className="animate-spin" /> : 'دخول'}</button>
        </form>
      </section>
    </div>
  )
}
