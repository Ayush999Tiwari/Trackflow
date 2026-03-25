import { useMemo } from 'react'
import { useTaskStore } from '../../store/useTaskStore'
import { applyFilters } from '../../utils/helpers'
import { PRIORITY_CONFIG } from '../../data/tasks'
import type { Task } from '../../types/task'

const DAY_W = 30    
const LABEL_W  = 200   
const ROW_H = 36   
const MAX_TASKS = 300  

interface BarInfo {
  left: number
  width:number
  marker: boolean
}

export default function TimelineView() {
  const tasks= useTaskStore(s => s.tasks)
  const filters = useTaskStore(s => s.filters)
  const filtered = useMemo(() => applyFilters(tasks, filters), [tasks, filters])
  const today = useMemo(() => { const d = new Date(); d.setHours(0,0,0,0); return d }, [])
  const monthStart = useMemo(() => new Date(today.getFullYear(), today.getMonth(), 1), [today])
  const monthEnd= useMemo(() => new Date(today.getFullYear(), today.getMonth() + 2, 0), [today])
  const totalDays = useMemo(() =>Math.ceil((monthEnd.getTime() - monthStart.getTime()) / 86_400_000), [monthEnd, monthStart])
  const todayOffset = Math.floor((today.getTime() - monthStart.getTime()) / 86_400_000) * DAY_W + DAY_W / 2
  const days = useMemo(() =>
    Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(monthStart); d.setDate(d.getDate() + i); return d
    }), [monthStart, totalDays])

  function getBar(task: Task): BarInfo | null {
    const due = new Date(task.dueDate); due.setHours(0,0,0,0)
    const dueOff = Math.floor((due.getTime() - monthStart.getTime()) / 86_400_000)
    if (!task.startDate) {
      if (dueOff < 0 || dueOff >= totalDays) return null
      return { left: dueOff * DAY_W, width: DAY_W, marker: true }
    }
    const start = new Date(task.startDate); start.setHours(0,0,0,0)
    const startOff = Math.max(0, Math.floor((start.getTime() - monthStart.getTime()) / 86_400_000))
    const endOff= Math.min(totalDays, dueOff + 1)

    if (endOff <= startOff || startOff >= totalDays || endOff < 0) return null
    return { left: startOff * DAY_W, width: (endOff - startOff) * DAY_W, marker: false }
  }
  const canvasTasks = filtered.slice(0, MAX_TASKS)
  const canvasWidth = LABEL_W + totalDays * DAY_W

  return (
    <div className="h-full flex flex-col overflow-hidden px-5 pb-5 min-h-0">
      <div className="flex-1 overflow-auto relative">
        <div style={{ minWidth: canvasWidth }}>
          <div
            className="flex sticky top-0 z-10"
            style={{ borderBottom: '1px solid rgba(255,255,255,.05)', background: '#0a0a14' }}
          >
            <div
              className="shrink-0 flex items-center px-3.5 sticky left-0 z-20 font-mono font-extrabold uppercase tracking-widest text-ink-muted"
              style={{
                width:LABEL_W,
                height: 36,
                fontSize: 10,
                background:'#0a0a14',
                borderRight:'1px solid rgba(255,255,255,.04)',
              }}
            >
              Task
            </div>
            <div className="flex-1 relative" style={{ height: 36 }}>
              {days.map((d, i) => {
                const isMonday = d.getDay() === 1
                const isToday  = d.toISOString().slice(0, 10) === today.toISOString().slice(0, 10)
                return (
                  <div
                    key={i}
                    className="absolute top-0 h-full"
                    style={{ left: i * DAY_W, width: DAY_W }}
                  >
                    {(isMonday || i === 0) && (
                      <span
                        className="absolute top-1/2 -translate-y-1/2 left-0.5 font-mono font-bold whitespace-nowrap"
                        style={{
                          fontSize: 9,
                          color:isToday ? '#818cf8' : '#374151',
                        }}
                      >
                        {d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                    {isToday && (
                      <div
                        className="absolute inset-y-0 left-1/2 -translate-x-1/2 rounded"
                        style={{ width: 2, background: '#6366f1' }}
                      />
                    )}
                    {isMonday && (
                      <div
                        className="absolute left-0 top-0 bottom-0"
                        style={{ width: 1, background: 'rgba(255,255,255,.04)' }}
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </div>
          <div
            className="absolute top-0 bottom-0 pointer-events-none z-5"
            style={{
              left: LABEL_W + todayOffset,
              width: 2,
              background: 'rgba(99,102,241,.15)',
            }}
          />
          {canvasTasks.map((task, i) => {
            const bar= getBar(task)
            const pcfg =PRIORITY_CONFIG[task.priority]
            const even = i % 2 === 0

            return (
              <div
                key={task.id}
                className="flex items-center"
                style={{
                  height: ROW_H,
                  background: even ? '#0a0a14' : '#0d0d1e',
                  borderBottom: '1px solid rgba(255,255,255,.025)',
                }}
              >
                <div
                  className="shrink-0 flex items-center gap-2 px-3.5 sticky left-0 z-10 overflow-hidden h-full"
                  style={{
                    width:LABEL_W,
                    background: even ? '#0a0a14' : '#0d0d1e',
                    borderRight:'1px solid rgba(255,255,255,.04)',
                  }}
                >
                  <div
                    className="shrink-0 rounded"
                    style={{ width: 3, height: 20, background: pcfg.color }}
                  />
                  <span
                    className="text-ink-secondary overflow-hidden text-ellipsis whitespace-nowrap"
                    style={{ fontSize: 11 }}
                  >
                    {task.title}
                  </span>
                </div>
                <div className="flex-1 relative h-full">
                  {bar && (
                    bar.marker ? (
                      <div
                        className="absolute top-1/2 -translate-y-1/2 rounded-sm"
                        title={`${task.title} — due ${task.dueDate}`}
                        style={{
                          left: bar.left + DAY_W / 2 - 5,
                          width: 10,
                          height: 10,
                          rotate: '45deg',
                          background: pcfg.color,
                          opacity: 0.9,
                          boxShadow: `0 0 6px ${pcfg.color}`,
                        }}
                      />
                    ) : (
                      
                      <div
                        className="absolute top-1/2 -translate-y-1/2 rounded overflow-hidden flex items-center"
                        title={`${task.title}`}
                        style={{
                          left: bar.left,
                          width: Math.max(bar.width - 2, 4),
                          height: 18,
                          background: `linear-gradient(90deg, ${pcfg.color}cc, ${pcfg.color}77)`,
                          border: `1px solid ${pcfg.color}`,
                        }}
                      >
                        <span
                          className="text-white font-bold pl-1.5 overflow-hidden text-ellipsis whitespace-nowrap"
                          style={{ fontSize: 9 }}
                        >
                          {task.title}
                        </span>
                      </div>
                    )
                  )}
                </div>
              </div>
            )
          })}

          {filtered.length > MAX_TASKS && (
            <div
              className="text-center font-mono text-ink-faint py-4"
              style={{ fontSize: 10 }}
            >
              Showing {MAX_TASKS} of {filtered.length} tasks — use filters to narrow results
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
