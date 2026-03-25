import { useTaskStore } from '../store/useTaskStore'
import { USERS, PRIORITY_ORDER, STATUS_ORDER, PRIORITY_CONFIG, STATUS_CONFIG } from '../data/tasks'
import type { Status, Priority } from '../types/task'
import Avatar from './Avatar'

export default function FilterPanel() {
  const filters = useTaskStore(s => s.filters)
  const clearFilters = useTaskStore(s => s.clearFilters)
  const toggleStatus = useTaskStore(s => s.toggleStatus)
  const togglePriority = useTaskStore(s => s.togglePriority)
  const toggleAssignee = useTaskStore(s => s.toggleAssignee)
  const setDateFrom = useTaskStore(s => s.setDateFrom)
  const setDateTo = useTaskStore(s => s.setDateTo)
  interface ChipProps {
    active: boolean
    onClick: () => void
    color: string
    children: React.ReactNode
  }

  const Chip = ({ active, onClick, color, children }: ChipProps) => (
    <button
      onClick={onClick}
      className="font-mono font-bold uppercase tracking-wide transition-all duration-100"
      style={{
        padding: '4px 10px',
        borderRadius: 16,
        fontSize: 10.5,
        cursor:'pointer',
        border:`1px solid ${active ? color:'rgba(255,255,255,.07)'}`,
        background:active ? `${color}20` : 'transparent',
        color:active ? color : '#374151',
      }}
    >
      {children}
    </button>
  )
  const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <div
      className="font-mono font-extrabold uppercase tracking-widest mb-2"
      style={{ fontSize: 10, color: '#1e293b' }}
    >
      {children}
    </div>
  )

  return (
    <div
      className="flex flex-col gap-5 overflow-y-auto shrink-0 py-4 px-3.5"
      style={{
        width:264,
        background:'#0d0d1e',
        borderRight:'1px solid rgba(255,255,255,.05)',
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="font-mono font-extrabold uppercase tracking-widest text-ink-muted"
          style={{ fontSize: 11 }}
        >
          Filters
        </span>
        <button
          onClick={clearFilters}
          className="font-mono font-bold"
          style={{ fontSize: 10, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Clear all ×
        </button>
      </div>
      <div>
        <SectionLabel>Status</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {STATUS_ORDER.map((s: Status) => (
            <Chip
              key={s}
              active={filters.statuses.includes(s)}
              onClick={() => toggleStatus(s)}
              color={STATUS_CONFIG[s].color}
            >
              {STATUS_CONFIG[s].label}
            </Chip>
          ))}
        </div>
      </div>
      <div>
        <SectionLabel>Priority</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {PRIORITY_ORDER.map((p: Priority) => (
            <Chip
              key={p}
              active={filters.priorities.includes(p)}
              onClick={() => togglePriority(p)}
              color={PRIORITY_CONFIG[p].color}
            >
              {PRIORITY_CONFIG[p].label}
            </Chip>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel>Assignee</SectionLabel>
        <div className="flex flex-col gap-2">
          {USERS.map(u => (
            <label
              key={u.id}
              className="flex items-center gap-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={filters.assignees.includes(u.id)}
                onChange={() => toggleAssignee(u.id)}
                style={{ accentColor: u.color, width: 13, height: 13 }}
              />
              <Avatar user={u} size={20} ring={false} />
              <span style={{ fontSize: 12, color: '#475569' }}>{u.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <SectionLabel>Due Date Range</SectionLabel>
        <div className="flex flex-col gap-2">
          {(
            [
              { key: 'from', label: 'From', value: filters.from, setter: setDateFrom },
              { key: 'to',   label: 'To',   value: filters.to,   setter: setDateTo   },
            ] satisfies { key: string; label: string; value: string; setter: (d: string) => void }[]
          ).map(({ key, label, value, setter }) => (
            <div key={key}>
              <div
                className="font-mono mb-1"
                style={{ fontSize: 9, color: '#1e293b' }}
              >
                {label}
              </div>
              <input
                type="date"
                value={value}
                onChange={e => setter(e.target.value)}
                style={{
                  width:'100%',
                  background:'#111126',
                  border:'1px solid rgba(255,255,255,.07)',
                  borderRadius: 4,
                  color:'#64748b',
                  padding:'4px 8px',
                  fontSize:11,
                  fontFamily: "'DM Mono', monospace",
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
