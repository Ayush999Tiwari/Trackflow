import { useEffect, useCallback } from 'react'
import { useTaskStore } from './store/useTaskStore'
import { hasActiveFilters } from './utils/helpers'
import { USERS, STATUS_CONFIG, PRIORITY_CONFIG } from './data/tasks'
import type { Status, Priority } from './types/task'
import Navbar from './components/Navbar'
import FilterPanel from './components/FilterPanel'
import KanbanView from './views/Kanban/KanbanView'
import ListView from './views/List/ListView'
import TimelineView from './views/Timeline/TimelineView'

export default function App() {
  const view = useTaskStore(s => s.view)
  const showFilters= useTaskStore(s => s.showFilters)
  const filters= useTaskStore(s => s.filters)
  const clearFilters = useTaskStore(s => s.clearFilters)
  const syncURLToState= useTaskStore(s => s.syncURLToState)
  const tickCollaborators = useTaskStore(s => s.tickCollaborators)
  const toggleStatus = useTaskStore(s => s.toggleStatus)
  const togglePriority= useTaskStore(s => s.togglePriority)
  const toggleAssignee = useTaskStore(s => s.toggleAssignee)
  const setFilters= useTaskStore(s => s.setFilters)

  useEffect(() => {
    const handler = () => syncURLToState()
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [syncURLToState])

  useEffect(() => {
    const iv = setInterval(tickCollaborators, 2800)
    return () => clearInterval(iv)
  }, [tickCollaborators])
  
  const removePill = useCallback((type: string, val: string) => {
    if (type === 'status') toggleStatus(val as Status)
    if (type === 'priority') togglePriority(val as Priority)
    if (type === 'assignee') toggleAssignee(val)
    if (type === 'from') setFilters({ ...filters, from: '' })
    if (type === 'to') setFilters({ ...filters, to: '' })
  }, [filters, setFilters, toggleStatus, togglePriority, toggleAssignee])

  const pills: { type: string; val: string; label: string; color: string }[] = [
    ...filters.statuses.map(s => ({ type: 'status',val: s, label: STATUS_CONFIG[s].label,color: STATUS_CONFIG[s].color })),
    ...filters.priorities.map(p => ({ type: 'priority', val: p, label: PRIORITY_CONFIG[p].label, color: PRIORITY_CONFIG[p].color })),
    ...filters.assignees.map(a => {
      const u = USERS.find(u => u.id === a)
      return u ? { type: 'assignee', val: a, label: u.initials, color: u.color } : null
    }).filter(Boolean) as { type: string; val: string; label: string; color: string }[],
    ...(filters.from ? [{ type: 'from', val: filters.from, label: `From ${filters.from}`, color: '#6366f1' }] : []),
    ...(filters.to? [{ type: 'to',val: filters.to,   label: `To ${filters.to}`,color: '#6366f1' }] : []),
  ]

  return (
    <div
      className="h-screen flex flex-col overflow-hidden font-sans"
      style={{ background: '#0a0a14', color: '#e2e8f0' }}
    >
      <Navbar />
      <div className="flex flex-1 overflow-hidden min-h-0">
        {showFilters && <FilterPanel />}

        <div className="flex flex-col flex-1 overflow-hidden min-h-0 pt-3.5">
          {hasActiveFilters(filters) && (
            <div className="flex items-center gap-1.5 flex-wrap px-5 pb-3 shrink-0">
              {pills.map((pill, i) => (
                <span
                  key={i}
                  className="flex items-center gap-1 font-mono font-bold rounded-full px-2 py-0.5"
                  style={{
                    fontSize: 10,
                    background:  `${pill.color}18`,
                    color: pill.color,
                    border: `1px solid ${pill.color}35`,
                  }}
                >
                  {pill.label}
                  <button
                    onClick={() => removePill(pill.type, pill.val)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: pill.color, opacity: 0.7, fontSize: 11, lineHeight: 1, padding: 0 }}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button
                onClick={clearFilters}
                className="font-mono font-bold"
                style={{ fontSize: 10, color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Clear all ×
              </button>
            </div>
          )}

          <div className="flex-1 overflow-hidden min-h-0 flex flex-col">
            {view === 'kanban' && <KanbanView />}
            {view === 'list' && <ListView />}
            {view === 'timeline' && <TimelineView />}
          </div>
        </div>
      </div>
    </div>
  )
}
