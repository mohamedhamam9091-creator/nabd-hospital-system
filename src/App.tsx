import { useEffect, useState } from 'react'
import { CalendarClock, FileHeart, LayoutDashboard, LogOut, Moon, Stethoscope, Sun, Users } from 'lucide-react'
import { useAuth } from './auth'
import { supabase } from './supabaseClient'
import { Spinner } from './components/ui'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Patients from './pages/Patients'
import Doctors from './pages/Doctors'
import Appointments from './pages/Appointments'
import Records from './pages/Records'

const NAV = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard, page: Dashboard },
  { id: 'patients', label: 'المرضى', icon: Users, page: Patients },
  { id: 'doctors', label: 'الأطباء', icon: Stethoscope, page: Doctors },
  { id: 'appointments', label: 'المواعيد', icon: CalendarClock, page: Appointments },
  { id: 'records', label: 'السجلات الطبية', icon: FileHeart, page: Records },
]

export const Logo = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
    <rect width="32" height="32" rx="10" fill="var(--brand)" />
    <path d="M4 17h6l3-7 5 13 3-6h7" stroke="var(--onbrand)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export default function App() {
  const { session, ready } = useAuth()
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark' || (!localStorage.getItem('theme') && matchMedia('(prefers-color-scheme: dark)').matches))
  const [page, setPage] = useState(() => location.hash.slice(1) || 'dashboard')

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { const h = () => setPage(location.hash.slice(1) || 'dashboard'); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])

  if (!ready) return <Spinner />
  if (!session) return <Login dark={dark} toggleDark={() => setDark(d => !d)} />

  const cur = NAV.find(n => n.id === page) ?? NAV[0]
  const Page = cur.page
  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-line bg-surface p-3 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-e lg:p-5">
        <div className="flex items-center justify-between lg:mb-8 lg:px-1">
          <div className="flex items-center gap-2.5"><Logo /><span className="font-display text-xl font-bold">نبض</span></div>
          <button className="icon-btn lg:hidden" onClick={() => setDark(d => !d)} aria-label="تبديل الوضع">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
        </div>
        <nav className="mt-3 flex gap-1 overflow-x-auto lg:mt-0 lg:flex-col" aria-label="التنقل">
          {NAV.map(n => <a key={n.id} href={`#${n.id}`} className="nav" data-on={cur.id === n.id} aria-current={cur.id === n.id ? 'page' : undefined}><n.icon size={18} />{n.label}</a>)}
        </nav>
        <div className="mt-auto hidden lg:absolute lg:bottom-5 lg:end-5 lg:start-5 lg:block">
          <div className="mb-3 truncate rounded-xl bg-soft px-3.5 py-2.5 text-xs text-mute" dir="ltr" title={session.user.email}>{session.user.email}</div>
          <div className="flex gap-2">
            <button className="btn btn-g flex-1" onClick={() => supabase.auth.signOut()}><LogOut size={16} />خروج</button>
            <button className="icon-btn border border-line" onClick={() => setDark(d => !d)} aria-label="تبديل الوضع">{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          </div>
        </div>
        <button className="btn btn-g mt-3 w-full lg:hidden" onClick={() => supabase.auth.signOut()}><LogOut size={16} />تسجيل الخروج ({session.user.email})</button>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8"><div className="mx-auto max-w-6xl"><Page /></div></main>
    </div>
  )
}
