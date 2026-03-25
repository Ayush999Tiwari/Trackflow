import { useMemo, useState, useRef, useCallback } from 'react'
import { useTaskStore } from '../../store/useTaskStore'
import { applyFilters } from '../../utils/helpers'
import { STATUS_ORDER } from '../../data/tasks'
import type { Task, Status } from '../../types/task'
import Column from '../../components/Column'

export default function KanbanView() {
  const tasks= useTaskStore(s => s.tasks)
  const filters= useTaskStore(s => s.filters)
  const collaborators =useTaskStore(s => s.collaborators)
  const updateStatus =useTaskStore(s => s.updateTaskStatus)
  const filtered = useMemo(() => applyFilters(tasks, filters), [tasks, filters])
  const byStatus = useMemo(() => {
    const m = Object.fromEntries(STATUS_ORDER.map(s => [s, [] as Task[]])) as Record<Status, Task[]>
    filtered.forEach(t => { m[t.status]?.push(t) })
    return m
  }, [filtered])
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dropCol,setDropCol] = useState<Status | null>(null)
  const ghostRef = useRef<HTMLElement | null>(null)
  const dragData  =useRef<{ taskId: string; srcStatus: Status; ox: number; oy: number } | null>(null)

  const handleMouseDown = useCallback(
    (e: React.MouseEvent<HTMLDivElement>, task: Task) => {
      if (e.button !== 0) return
      e.preventDefault()

      const card = e.currentTarget as HTMLElement
      const rect = card.getBoundingClientRect()
      const ghost = card.cloneNode(true) as HTMLElement
      Object.assign(ghost.style, {
        position:'fixed',
        left:`${rect.left}px`,
        top:`${rect.top}px`,
        width:`${rect.width}px`,
        pointerEvents:'none',
        zIndex:'9999',
        opacity: '0.92',
        borderRadius:  '8px',
        boxShadow: '0 28px 56px rgba(0,0,0,.9), 0 0 0 2px rgba(99,102,241,.6)',
        transform: 'rotate(1.5deg) scale(1.03)',
        transition: 'none',
      })
      document.body.appendChild(ghost)
      ghostRef.current = ghost

      dragData.current = {
        taskId: task.id,
        srcStatus: task.status,
        ox: e.clientX - rect.left,
        oy: e.clientY - rect.top,
      }
      setDraggingId(task.id)
      const onMove = (mv: MouseEvent) => {
        const g = ghostRef.current
        if (!g) return
        g.style.left = `${mv.clientX -(dragData.current?.ox ?? 0)}px`
        g.style.top = `${mv.clientY- (dragData.current?.oy ?? 0)}px`

        const el  = document.elementFromPoint(mv.clientX, mv.clientY) as HTMLElement | null
        const col = el?.closest<HTMLElement>('[data-col]')
        setDropCol((col?.dataset.col as Status) ?? null)
      }
      const onUp = (up: MouseEvent) => {
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup',   onUp)
        ghostRef.current?.remove()
        ghostRef.current = null
        const el  = document.elementFromPoint(up.clientX, up.clientY) as HTMLElement | null
        const col = el?.closest<HTMLElement>('[data-col]')
        const ns  = col?.dataset.col as Status | undefined
        if (ns && dragData.current && ns !== dragData.current.srcStatus) {
          updateStatus(dragData.current.taskId, ns)
        }
        setDraggingId(null)
        setDropCol(null)
        dragData.current = null
      }
      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup',   onUp)
    },
    [updateStatus],
  )
  return (
    <div className="flex gap-2.5 h-full overflow-hidden px-5 pb-5">
      {STATUS_ORDER.map(status => (
        <Column
          key={status}
          status={status}
          tasks={byStatus[status]}
          isDropTarget={dropCol === status && draggingId !== null}
          draggingId={draggingId}
          collaborators={collaborators}
          filters={filters}
          onMouseDown={handleMouseDown}
        />
      ))}
    </div>
  )
}
