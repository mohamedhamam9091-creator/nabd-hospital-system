import { useEffect, useState } from 'react'

export function errMsg(e: any): string {
  const m = String(e?.message || e || ''), c = e?.code
  if (/Invalid login/i.test(m)) return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
  if (/not confirmed/i.test(m)) return 'يجب تأكيد البريد الإلكتروني أولاً من الرسالة المرسلة إليك.'
  if (/failed to fetch|network/i.test(m)) return 'تعذر الاتصال بـ Supabase. تأكد من الإنترنت ومن مفاتيح المشروع في ملف .env.'
  if (c === '42501' || /row-level security|permission denied/i.test(m)) return 'لا توجد صلاحية على هذا الجدول. أضف سياسة RLS تسمح للمستخدمين المسجلين بالقراءة والكتابة.'
  if (c === '23503') return 'لا يمكن إتمام العملية لوجود بيانات مرتبطة بهذا السجل (مواعيد أو سجلات طبية).'
  if (c === '23505') return 'هذه القيمة مسجلة من قبل.'
  if (c === '23502') return 'يوجد حقل مطلوب لم يتم ملؤه.'
  return 'حدث خطأ غير متوقع: ' + m
}
export function ok<T>(r: { data: T | null; error: any }): T { if (r.error) throw r.error; return r.data as T }

const L = 'ar-EG-u-nu-latn'
export const fmtDate = (v?: string | null) => v ? new Date(v).toLocaleDateString(L, { day: 'numeric', month: 'long', year: 'numeric' }) : '—'
export const fmtDT = (v?: string | null) => v ? new Date(v).toLocaleString(L, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—'
export const toLocalInput = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16)
export const ageOf = (dob?: string | null) => dob ? Math.floor((Date.now() - new Date(dob).getTime()) / 31557600000) : null

export function useLoad<T>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tick, setTick] = useState(0)
  useEffect(() => {
    let live = true
    setLoading(true)
    fn().then(d => { if (live) { setData(d); setError('') } })
      .catch(e => live && setError(errMsg(e)))
      .finally(() => live && setLoading(false))
    return () => { live = false }
  }, [...deps, tick])
  return { data, loading, error, reload: () => setTick(t => t + 1) }
}
