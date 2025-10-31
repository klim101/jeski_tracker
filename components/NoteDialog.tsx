'use client'
import React, { useState, useEffect } from 'react'
import type { Entry } from '@/lib/types'

type Props = {
  open: boolean
  onClose(): void
  date: string
  trackId: string
  current?: Entry | null
  onSave(note: string): void
  onDelete(): void
}

export default function NoteDialog({ open, onClose, date, trackId, current, onSave, onDelete }: Props) {
  const [val, setVal] = useState(current?.note ?? '')
  useEffect(()=>{ setVal(current?.note ?? '') }, [current, open])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg card p-4">
        <div className="text-sm opacity-60 mb-2">{date}</div>
        <textarea className="w-full h-40 p-3 rounded-xl border border-black/10 bg-transparent outline-none"
          placeholder="Заметка…" value={val} onChange={e=>setVal(e.target.value)} />
        <div className="flex gap-2 mt-3 justify-end">
          <button onClick={onClose} className="px-3 py-2 rounded-xl border border-black/10">Отмена</button>
          {current && <button onClick={onDelete} className="px-3 py-2 rounded-xl border border-black/10">Удалить</button>}
          <button onClick={()=>onSave(val)} className="px-3 py-2 rounded-xl bg-black text-white dark:bg-white dark:text-black rounded-xl">Сохранить</button>
        </div>
      </div>
    </div>
  )
}
