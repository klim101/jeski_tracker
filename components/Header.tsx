'use client'
import React, { useEffect, useState } from 'react'
import { getBrowserClient } from '@/lib/supabase-browser'

export default function Header() {
  const [email, setEmail] = useState('')
  const [user, setUser] = useState<any>(null)
  const supabase = getBrowserClient()

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, sess) => setUser(sess?.user ?? null))
    return () => sub.subscription.unsubscribe()
  }, [])

  const signIn = async () => {
    if (!supabase) return alert('Supabase env не настроен — приложение работает в локальном режиме (LocalStorage)')
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } })
    if (error) alert(error.message); else alert('Мы отправили письмо со ссылкой для входа.')
  }
  const signOut = async () => { await supabase?.auth.signOut() }

  return (
    <div className="container mt-6 mb-3">
      <div className="flex items-center justify-between">
        <div className="text-xl font-semibold">🗓️ Timeline Tracker</div>
        <div className="flex items-center gap-2 text-sm">
          {!user ? (
            <>
              <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="email для входа" className="px-3 py-2 rounded-xl border border-black/10 bg-transparent outline-none"/>
              <button onClick={signIn} className="px-3 py-2 rounded-xl border border-black/10">Войти</button>
            </>
          ) : (
            <>
              <div className="opacity-70">{user.email}</div>
              <button onClick={signOut} className="px-3 py-2 rounded-xl border border-black/10">Выйти</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
