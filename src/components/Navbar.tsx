import { useTaskStore } from '../store/useTaskStore'
import { COLLAB_USERS } from '../data/tasks'
import { hasActiveFilters } from '../utils/helpers'
import Avatar from './Avatar'

const VIEWS = [
  { id: 'kanban', icon: '⧉', label: 'Kanban'   },
  { id: 'list', icon: '☰', label: 'List'     },
  { id: 'timeline',icon: '⊷', label: 'Timeline' },
] as const

export default function Navbar() {
  const view = useTaskStore(s => s.view)
  const setView = useTaskStore(s => s.setView)
  const toggleFilters = useTaskStore(s => s.toggleFilters)
  const filters = useTaskStore(s => s.filters)
  const tasks = useTaskStore(s => s.tasks)
  const collaborators = useTaskStore(s => s.collaborators)
  const filteredCount = useTaskStore(s => s.filteredTasks)().length

  const activeCount =
    filters.statuses.length   +
    filters.priorities.length +
    filters.assignees.length  +
    (filters.from ? 1 : 0)   +
    (filters.to? 1 : 0)

  return (
    <header
      className="h-14 flex items-center justify-between px-5 shrink-0 gap-3"
      style={{ borderBottom: '1px solid rgba(255,255,255,.05)', background: '#0a0a14' }}
    >
      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-white font-black text-sm"
          style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}
        >
          *
        </div>
        <span className="font-sans font-extrabold text-sm tracking-tight" style={{ color: '#e2e8f0' }}>
          Track<span style={{ color: '#6366f1' }}>flow</span>
        </span>
        <span className="font-mono text-ink-faint" style={{ fontSize: 10 }}>
          {filteredCount}/{tasks.length}
        </span>
      </div>

      <div
        className="flex gap-0.5 rounded-lg p-0.5"
        style={{ background: 'rgba(255,255,255,.03)' }}
      >
        {VIEWS.map(v => (
          <button
            key={v.id}
            onClick={() => setView(v.id)}
            className="px-3.5 py-1.5 rounded-md text-xs font-bold transition-all duration-100 font-sans"
            style={{
              background: view === v.id ? '#6366f1' : 'transparent',
              color:view === v.id ? '#fff'    : '#374151',
              border:'none',
              cursor:'pointer',
            }}
          >
            {v.icon} {v.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full animate-heartbeat" style={{ background: '#10b981' }} />
          <span className="font-mono text-ink-faint whitespace-nowrap" style={{ fontSize: 10 }}>
            {collaborators.length} online
          </span>
          <div className="flex">
            {COLLAB_USERS.slice(0, collaborators.length).map((c, i) => (
              <div key={c.id} style={{ marginLeft: i > 0 ? -6 : 0, zIndex: 10 - i }}>
                <Avatar user={c} size={22} />
              </div>
            ))}
          </div>
        </div>
        <button
          onClick={toggleFilters}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold font-sans transition-all duration-100"
          style={{
            border: `1px solid ${hasActiveFilters(filters) ? '#6366f1' : 'rgba(255,255,255,.08)'}`,
            background: hasActiveFilters(filters) ? 'rgba(99,102,241,.1)' : 'transparent',
            color: hasActiveFilters(filters) ? '#818cf8' : '#374151',
            cursor:'pointer',
          }}
        >
          & Filters
          {activeCount > 0 && (
            <span
              className="rounded-full px-1.5 font-mono font-black"
              style={{ background: '#6366f1', color: '#fff', fontSize: 9 }}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}
