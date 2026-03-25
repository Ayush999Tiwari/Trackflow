import type { Task, Status, Collaborator } from '../types/task'
import { STATUS_CONFIG } from '../data/tasks'
import TaskCard from './TaskCard'
import { hasActiveFilters } from '../utils/helpers'
import type { Filters } from '../types/task'

interface ColumnProps {
  status:Status
  tasks: Task[]
  isDropTarget: boolean
  draggingId: string | null
  collaborators: Collaborator[]
  filters: Filters
  onMouseDown: (e: React.MouseEvent<HTMLDivElement>, task: Task) => void
}

export default function Column({
  status,
  tasks,
  isDropTarget,
  draggingId,
  collaborators,
  filters,
  onMouseDown,
}: ColumnProps) {
  const cfg = STATUS_CONFIG[status]

  return (
    <div
      data-col={status}
      className="flex flex-col rounded-xl overflow-hidden transition-all duration-100 min-w-[230px] max-w-xs flex-1"
      style={{
        background: isDropTarget ? 'rgba(99,102,241,.07)' : '#0d0d1e',
        border:`1px solid ${isDropTarget ? 'rgba(99,102,241,.45)' : 'rgba(255,255,255,.05)'}`,
      }}
    >
    
      <div
        className="flex items-center justify-between px-3 py-2.5 shrink-0"
        style={{
          borderBottom: '1px solid rgba(255,255,255,.05)',
          background: 'rgba(255,255,255,.02)',
        }}
      >
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ background: cfg.color }} />
          <span
            className="font-mono font-extrabold uppercase tracking-widest text-ink-muted"
            style={{ fontSize: 10 }}
          >
            {cfg.label}
          </span>
        </div>
        <span
          className="font-mono font-bold text-ink-muted rounded-full px-1.5 py-px"
          style={{
            fontSize: 10,
            background: 'rgba(255,255,255,.05)',
          }}
        >
          {tasks.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-1.5">
        {tasks.length === 0 && (
          <div
            className="flex-1 flex flex-col items-center justify-center text-center p-5 rounded-lg min-h-[100px]"
            style={{ border: '2px dashed rgba(255,255,255,.04)' }}
          >
            <div className="text-2xl mb-1.5" style={{ color: 'rgba(255,255,255,.04)' }}>▭</div>
            <p className="text-xs font-bold" style={{ color: '#1e2d3d' }}>
              {hasActiveFilters(filters) ? 'No matching tasks' : 'Drop tasks here'}
            </p>
          </div>
        )}

        {tasks.map(task => (
          <TaskCard
            key={task.id}
            task={task}
            isDragging={draggingId === task.id}
            activeCollabs={collaborators.filter(c => c.taskId === task.id)}
            onMouseDown={e => onMouseDown(e, task)}
          />
        ))}
        {isDropTarget && draggingId && (
          <TaskCard
            key="placeholder"
            task={{ id: '__placeholder__', title: '', status, priority: 'low', assigneeId: '', dueDate: '', startDate: null }}
            isPlaceholder
          />
        )}
      </div>
    </div>
  )
}
