'use client'
import React, { useEffect, useState } from 'react'
import Header from '@/components/Header'
import Timeline from '@/components/Timeline'
import NoteDialog from '@/components/NoteDialog'
import type { Group, Track, Entry } from '@/lib/types'
import { iso } from '@/lib/date'

export default function Page() {
  const [groups, setGroups] = useState<Group[]>([{id:'g1', name:'Работа', position:1}, {id:'g2', name:'Личное', position:2}])
  const [tracks, setTracks] = useState<Track[]>([])
  const [entries, setEntries] = useState<Entry[]>([])

  useEffect(()=>{
    const s = localStorage.getItem('tt_state_v1')
    if (s) {
      try {
        const j = JSON.parse(s)
        setGroups(j.groups||groups); setTracks(j.tracks||[]); setEntries(j.entries||[])
      } catch {}
    }
  }, [])
  useEffect(()=>{
    localStorage.setItem('tt_state_v1', JSON.stringify({groups, tracks, entries}))
  }, [groups, tracks, entries])

  const onAddGroup = () => {
    const name = prompt('Название подгруппы?'); if (!name) return
    const id = 'g' + Math.random().toString(36).slice(2,8)
    setGroups(g => g.concat({id, name, position: g.length+1}))
  }
  const onGroupAction = (gid: string, action: 'addTrack'|'rename'|'delete') => {
    const g = groups.find(x=>x.id===gid); if (!g) return
    if (action==='addTrack') {
      const name = prompt('Название дорожки?'); if (!name) return
      const id = 't' + Math.random().toString(36).slice(2,8)
      setTracks(ts => ts.concat({id, group_id: gid, name, position: ts.filter(x=>x.group_id===gid).length+1}))
    } else if (action==='rename') {
      const name = prompt('Новое имя группы:', g.name); if (!name) return
      setGroups(gs => gs.map(x=>x.id===gid? {...x, name}: x))
    } else {
      if (tracks.some(t=>t.group_id===gid)) { alert('Сначала удалите дорожки этой группы'); return }
      setGroups(gs => gs.filter(x=>x.id!==gid))
    }
  }

  const [dlg, setDlg] = useState<{open:boolean, trackId:string, date:string, current?:Entry|null}>({open:false, trackId:'', date: iso(new Date())})
  const onAddTrack = (gid:string)=> onGroupAction(gid,'addTrack')
  const onNote = (trackId: string, date: string, current?: Entry|null) => setDlg({open:true, trackId, date, current})

  const saveNote = (note: string) => {
    setEntries(es => {
      const idx = es.findIndex(e => e.track_id===dlg.trackId && e.date===dlg.date)
      if (idx === -1) return es.concat({ id: 'e'+Math.random().toString(36).slice(2,8), track_id: dlg.trackId, date: dlg.date, note })
      const copy = es.slice(); copy[idx] = {...copy[idx], note}; return copy
    })
    setDlg({open:false, trackId:'', date: iso(new Date())})
  }
  const delNote = () => {
    setEntries(es => es.filter(e=> !(e.track_id===dlg.trackId && e.date===dlg.date)))
    setDlg({open:false, trackId:'', date: iso(new Date())})
  }

  return (
    <>
      <Header />
      <div className="container">
        <Timeline
          groups={groups} tracks={tracks} entries={entries}
          onAddGroup={onAddGroup}
          onGroupAction={onGroupAction}
          onAddTrack={onAddTrack}
          onNote={onNote}
        />
      </div>
      <NoteDialog open={dlg.open} date={dlg.date} trackId={dlg.trackId} current={dlg.current||undefined}
        onClose={()=>setDlg({...dlg, open:false})} onSave={saveNote} onDelete={delNote} />
    </>
  )
}
