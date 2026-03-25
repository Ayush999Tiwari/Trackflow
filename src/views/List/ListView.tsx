import { useMemo, useState, useRef, useEffect, useCallback } from 'react'
import { useTaskStore } from '../../store/useTaskStore'
import { applyFilters, compareByField, getDueDateInfo } from '../../utils/helpers'
import { USERS, PRIORITY_CONFIG, STATUS_ORDER, STATUS_CONFIG } from '../../data/tasks'
import type { SortField, SortDir, SortState, Status } from '../../types/task'
import Avatar from '../../components/Avatar'
const ROW_H = 50   
const BUF = 6   

export default function ListView() {
  const tasks = useTaskStore(s => s.tasks)
  const filters = useTaskStore(s => s.filters)
  const clearFilters= useTaskStore(s => s.clearFilters)
  const updateStatus = useTaskStore(s => s.updateTaskStatus)

  const [sort, setSort] = useState<SortState>({ field: null, dir: 1 })
  const [scrollTop, setST] = useState(0)
  const [viewH, setViewH] = useState(600)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sorted = useMemo(() => {
    const base = applyFilters(tasks, filters)
    if (!sort.field) return base
    return [...base].sort((a, b) => compareByField(a, b, sort.field!, sort.dir))
  }, [tasks, filters, sort])
  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_H) - BUF)
  const endIdx = Math.min(sorted.length, Math.ceil((scrollTop + viewH) / ROW_H) + BUF)
  const visible = sorted.slice(startIdx, endIdx)

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setViewH(entry.contentRect.height))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toggleSort = useCallback((f: SortField) => {
    setSort(prev => prev.field === f ? { field: f, dir: (-prev.dir) as SortDir } : { field: f, dir: 1 })
  }, [])

  if (sorted.length === 0) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4" style={{ color: '#1e293b' }}>
      <div className="text-5xl opacity-40">@</div>
      <div className="text-base font-bold text-slate-500">No tasks found</div>
      <div className="text-sm text-ink-faint">Adjust your filters to see results</div>
      <button
        onClick={clearFilters}
        className="px-4 py-2 rounded-md text-sm font-bold text-white"
        style={{ background: '#6366f1', border: 'none', cursor: 'pointer' }}
      >
        Clear Filters
      </button>
    </div>
  )
  const SortTH = ({
    label, field, width
  }: { label: string; field: SortField | null; width: string }) => (
    <th
      onClick={() => field && toggleSort(field)}
      className="font-mono font-extrabold uppercase tracking-widest text-left h-10 px-3.5 whitespace-nowrap"
      style={{
        width,
        fontSize: 10,
        color: sort.field === field ? '#818cf8' : '#374151',
        cursor: field ? 'pointer' : 'default',
        userSelect:'none',
        background: '#0a0a14',
        borderBottom:'1px solid rgba(255,255,255,.05)',
      }}
    >
      {label}
      {field && (
        <span className="ml-1" style={{ color: sort.field === field ? '#6366f1' : '#1e293b' }}>
          {sort.field === field ? (sort.dir === 1 ? '↑' : '↓') : '↕'}
        </span>
      )}
    </th>
  )

  const colWidths = { title: '40%', priority: '12%', status: '14%', due: '14%', assignee: '20%' }
  return (
    <div className="h-full flex flex-col overflow-hidden px-5 pb-5 min-h-0">
      <table className="w-full shrink-0" style={{ borderCollapse: 'collapse', tableLayout: 'fixed' }}>
        <colgroup>
          {Object.values(colWidths).map((w, i) => <col key={i} style={{ width: w }} />)}
        </colgroup>
        <thead>
          <tr>
            <SortTH label="Title" field="title"    width={colWidths.title}    />
            <SortTH label="Priority" field="priority" width={colWidths.priority} />
            <SortTH label="Status" field={null}     width={colWidths.status}   />
            <SortTH label="Due Date" field="dueDate"  width={colWidths.due}      />
            <SortTH label="Assignee" field={null}     width={colWidths.assignee} />
          </tr>
        </thead>
      </table>
      <div
        ref={scrollRef}
        onScroll={e => setST(e.currentTarget.scrollTop)}
        className="flex-1 overflow-y-auto relative min-h-0"
      >
        <div style={{ height: sorted.length * ROW_H, position: 'relative' }}>
          <table
            className="w-full absolute"
            style={{
              borderCollapse: 'collapse',
              tableLayout: 'fixed',
              top: startIdx * ROW_H,
            }}
          >
            <colgroup>
              {Object.values(colWidths).map((w, i) => <col key={i} style={{ width: w }} />)}
            </colgroup>
            <tbody>
              {visible.map((task, i) => {
                const user  = USERS.find(u => u.id === task.assigneeId)
                const di = getDueDateInfo(task.dueDate)
                const pcfg = PRIORITY_CONFIG[task.priority]
                const scfg = STATUS_CONFIG[task.status]
                const even = (startIdx + i) % 2 === 0
                const dateClr = di.type === 'overdue' ? '#f43f5e': di.type === 'today' ? '#f59e0b': '#475569'

                return (
                  <tr
                    key={task.id}
                    style={{
                      height: ROW_H,
                      background: even ? '#0a0a14' : '#0d0d1e',
                      borderBottom: '1px solid rgba(255,255,255,.03)',
                    }}
                  >
                    <td className="px-3.5">
                      <div className="flex items-center gap-2">
                        <div
                          className="rounded shrink-0"
                          style={{ width: 3, height: 28, background: pcfg.color }}
                        />
                        <span
                          className="text-ink-primary font-medium overflow-hidden text-ellipsis whitespace-nowrap"
                          style={{ fontSize: 12.5 }}
                        >
                          {task.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5">
                      <span
                        className="font-mono font-black uppercase tracking-wide"
                        style={{
                          fontSize:9,
                          padding:'2px 5px',
                          borderRadius: 3,
                          background: pcfg.dim,
                          color: pcfg.color,
                          border:`1px solid ${pcfg.color}35`,
                        }}
                      >
                        {pcfg.label}
                      </span>
                    </td>
                    <td className="px-3.5">
                      <select
                        value={task.status}
                        onChange={e => updateStatus(task.id, e.target.value as Status)}
                        style={{
                          background: '111126',
                          border: '1px solid rgba(255,255,255,.08)',
                          borderRadius: 4,
                          color: scfg.color,
                          fontSize: 10,
                          fontWeight:   700,
                          padding: '3px 6px',
                          cursor: 'pointer',
                          fontFamily: "'DM Mono', monospace",
                          appearance:'auto',
                        }}
                      >
                        {STATUS_ORDER.map(s => (
                          <option
                            key={s}
                            value={s}
                            style={{ color: '#c8d6e8', background: '#111126' }}
                          >
                            {STATUS_CONFIG[s].label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5">
                      <span
                        className="font-mono"
                        style={{
                          fontSize: 10,
                          color:dateClr,
                          fontWeight: di.type !== 'normal' ? 700 : 400,
                        }}
                      >
                        {di.text}
                      </span>
                    </td>
                    <td className="px-3.5">
                      {user && (
                        <div className="flex items-center gap-2">
                          <Avatar user={user} size={23} />
                          <span
                            className="text-ink-secondary overflow-hidden text-ellipsis whitespace-nowrap"
                            style={{ fontSize: 11 }}
                          >
                            {user.name}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
