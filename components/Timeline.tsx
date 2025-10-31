'use client'
import React, { useMemo, useRef } from 'react'
import { addDays, iso } from '@/lib/date'
import type { Entry, Group, Track } from '@/lib/types'

type Props = {
  groups: Group[]
  tracks: Track[]
  entries: Entry[]
  onAddGroup(): void
  onGroupAction(gid: string, action: 'addTrack' | 'rename' | 'delete'): void
  onAddTrack(gid: string): void
  onNote(trackId: string, date: string, current?: Entry | null): void
}

export default function Timeline({ groups, tracks, entries, onAddGroup, onGroupAction, onAddTrack, onNote }: Props) {
  const width = 1100
  const rowH = 44
  const padL = 72, padR = 16, padT = 12, padB = 32

  const today = useMemo(() => new Date(), [])
  const start = useMemo(() => addDays(today, -90), [today])
  const finish = useMemo(() => addDays(today, +90), [today])
  const days = useMemo(() => {
    const arr: Date[] = []
    let d = new Date(start)
    while (d <= finish) { arr.push(new Date(d)); d = addDays(d, 1) }
    return arr
  }, [start, finish])

  const groupRows = groups.flatMap(g => {
    const ts = tracks.filter(t => t.group_id === g.id).sort((a,b)=>a.position-b.position)
    return [{ type:'group' as const, id:g.id, label:'▧ '+g.name } as const].concat(
      ts.map(t => ({ type:'track' as const, id:t.id, label:'• '+t.name } as const))
    )
  })
  const rows = [{ type:'addGroup' as const, id:'add', label:'▧ + Новая подгруппа' as const }].concat(groupRows)
  rows.push({ type:'days' as const, id:'days', label:'ДНИ' as const })

  const height = padT + padB + rows.length * rowH
  const innerW = width - padL - padR

  const xFor = (d: Date) => {
    const total = (finish.getTime() - start.getTime())
    const dx = (d.getTime() - start.getTime())
    return padL + Math.max(0, Math.min(innerW, Math.round(innerW * dx / total)))
  }
  const dateFor = (x: number) => {
    const t = (x - padL) / innerW
    const ms = start.getTime() + (finish.getTime()-start.getTime()) * t
    const d = new Date(ms)
    d.setHours(12,0,0,0)
    return iso(d)
  }

  const svgRef = useRef<SVGSVGElement>(null)
  const onClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const rowIndex = Math.floor((y - padT) / rowH)
    if (rowIndex < 0 || rowIndex >= rows.length) return
    const row = rows[rowIndex]
    if (x < padL || x > width - padR) {
      if (row.type === 'addGroup') { onAddGroup(); return }
      if (row.type === 'group') { onGroupAction(row.id, 'addTrack'); return }
      return
    }
    if (row.type === 'track') {
      const d = dateFor(x)
      const existing = entries.find(en => en.track_id === row.id && en.date === d) || null
      onNote(row.id, d, existing)
    } else if (row.type === 'group') {
      onGroupAction(row.id, 'addTrack')
    } else if (row.type === 'addGroup') {
      onAddGroup()
    }
  }

  return (
    <div className="card p-3 overflow-x-auto">
      <svg ref={svgRef} width={width} height={height} onClick={onClick} className="select-none touch-manipulation">
        <line x1={xFor(today)} y1={padT} x2={xFor(today)} y2={height-padB} stroke="currentColor" opacity="0.45" strokeDasharray="4 4" />
        <text x={width - 160} y={padT+16} fontSize="12" fill="currentColor" opacity="0.7">сегодня</text>

        {rows.map((r, idx) => {
          const y = padT + idx * rowH + rowH/2
          const isDays = r.type === 'days'
          return (
            <g key={r.id + '_' + idx}>
              <text x={16} y={y+4} fontSize="13" className="fill-current">{r.label}</text>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="currentColor" opacity={isDays?0.25: (r.type==='group'?0.15:0.25)} strokeDasharray={r.type==='group'?'3 3':'0'} />
            </g>
          )
        })}

        {rows.map((r, idx) => r.type==='days' ? (
          <g key={'ticks'}>
            {days.map((d, i) => (
              <line key={i} x1={xFor(d)} y1={height-padB-8} x2={xFor(d)} y2={height-padB+8} stroke="currentColor" opacity="0.25" />
            ))}
          </g>
        ): null)}

        {groups.flatMap(g => tracks.filter(t=>t.group_id===g.id)).map(t => {
          const rowIndex = rows.findIndex(r => r.type==='track' && r.id===t.id)
          const y = padT + rowIndex * rowH + rowH/2
          const my = entries.filter(e => e.track_id===t.id)
          return (
            <g key={'trackdots_'+t.id}>
              {my.map((e, i) => {
                const x = xFor(new Date(e.date+'T00:00:00'))
                const sz = Math.max(2, Math.min(28, 8 + (e.note?.length||0)/4))
                if (!e.note) {
                  return <circle key={i} cx={x} cy={y} r={2} fill="currentColor" opacity="0.7">
                    <title>{`${t.name} — ${e.date}`}</title>
                  </circle>
                }
                const glyph = (e.note.length > 24) ? '♫' : '♪'
                return <text key={i} x={x} y={y+4} textAnchor="middle" fontSize={sz} className="fill-current">{glyph}
                  <title>{`${t.name} — ${e.date}
${e.note}`}</title>
                </text>
              })}
            </g>
          )
        })}
      </svg>
      <div className="text-xs opacity-60 mt-2">ЛКМ/тап по строке дорожки — заметка. Клик по названию группы — добавить дорожку. «▧ + Новая подгруппа» — создать группу. Сегодня по центру.</div>
    </div>
  )
}
