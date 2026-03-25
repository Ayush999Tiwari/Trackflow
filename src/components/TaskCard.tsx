import type { Task, Collaborator } from '../types/task'
import { PRIORITY_CONFIG } from '../data/tasks'
import { getDueDateInfo } from '../utils/helpers'
import { USERS } from '../data/tasks'
import Avatar from './Avatar'

interface TaskCardProps {
  task: Task
  isDragging?: boolean
  isPlaceholder?: boolean
  activeCollabs?: Collaborator[]
  onMouseDown?: (e: React.MouseEvent<HTMLDivElement>) => void
}

export default function TaskCard({
  task,
  isDragging= false,
  isPlaceholder =false,
  activeCollabs = [],
  onMouseDown,
}: TaskCardProps) {
  const user = USERS.find(u => u.id === task.assigneeId)
  const di = getDueDateInfo(task.dueDate)
  const pcfg = PRIORITY_CONFIG[task.priority]

  if (isPlaceholder) {
    return (
      <div
        className="rounded-lg shrink-0 border-2 border-dashed"
        style={{
          height: 74,
          borderColor: 'rgba(99,102,241,.35)',
          background: 'rgba(99,102,241,.04)',
        }}
      />
    )
  }

  const dateColorClass =
    di.type === 'overdue' ? 'text-rose-500'   :
    di.type === 'today' ?'text-amber-400'  :
    di.type === 'soon'? 'text-yellow-400' : 'text-ink-muted'

  return (
    <div
      data-task-id={task.id}
      onMouseDown={onMouseDown}
      className="rounded-lg relative overflow-hidden shrink-0 select-none transition-opacity"
      style={{
        background:isDragging ? 'rgba(15,15,28,.45)' : '#111126',
        border:`1px solid ${isDragging ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.07)'}`,
        padding:'10px 12px 10px 16px',
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.3 : 1,
      }}
    >
      <div
        className="absolute left-0 top-0 bottom-0 rounded-l-lg"
        style={{ width: 3, background: pcfg.color }}
      />
      <p className="text-ink-primary font-semibold leading-snug mb-2" style={{ fontSize: 12.5 }}>
        {task.title}
      </p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span
            className="font-mono font-black uppercase tracking-wide leading-none"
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
          <span
            className={`font-mono leading-none ${dateColorClass}`}
            style={{ fontSize: 10, fontWeight: di.type !== 'normal' ? 700 : 400 }}
          >
            {di.text}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {activeCollabs.slice(0, 2).map(c => (
            <div
              key={c.id}
              className="animate-pulse2 rounded-full flex items-center justify-center font-black text-white"
              style={{
                width: 17,
                height:17,
                background: c.color,
                fontSize:7,
                boxShadow:'0 0 0 2px #111126',
              }}
            >
              {c.initials[0]}
            </div>
          ))}
          {activeCollabs.length > 2 && (
            <div
              className="rounded-full flex items-center justify-center font-black text-ink-secondary"
              style={{
                width:17,
                height:17,
                background:'#1e293b',
                fontSize:7,
                boxShadow:'0 0 0 2px #111126',
              }}
            >
              +{activeCollabs.length - 2}
            </div>
          )}
          {user && <Avatar user={user} size={21} />}
        </div>
      </div>
    </div>
  )
}
