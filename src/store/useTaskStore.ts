import { create } from 'zustand'
import type { Task, Filters, Status, Collaborator } from '../types/task'
import { generateTasks, COLLAB_USERS } from '../data/tasks'
import {parseURLFilters,syncFiltersToURL,applyFilters,EMPTY_FILTERS,toggleInArray,} from '../utils/helpers'
import type { Priority } from '../types/task'

interface TaskStore {
  tasks: Task[]
  filters: Filters
  collaborators: Collaborator[]
  view: 'kanban' | 'list' | 'timeline'
  showFilters: boolean
  filteredTasks: () => Task[]
  setView: (v: TaskStore['view']) => void
  toggleFilters: () => void
  updateTaskStatus: (id: string, status: Status) => void
  setFilters: (f: Filters) => void
  clearFilters: () => void
  toggleStatus: (s: Status) => void
  togglePriority: (p: Priority) => void
  toggleAssignee: (id: string) => void
  setDateFrom:(d: string) => void
  setDateTo: (d: string) => void
  syncURLToState: () => void
  tickCollaborators: () => void
}

const TASK_POOL = generateTasks(520)
const CANDIDATE_IDS = TASK_POOL.slice(0, 80).map(t => t.id)
const rndId = () => CANDIDATE_IDS[Math.floor(Math.random() * CANDIDATE_IDS.length)]
const initCollabs: Collaborator[] = COLLAB_USERS.map(u => ({ ...u, taskId: rndId() }))
export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: TASK_POOL,
  filters: parseURLFilters(),
  collaborators: initCollabs,
  view: 'kanban',
  showFilters:false,
  filteredTasks: () => applyFilters(get().tasks, get().filters),
  setView: v => set({ view: v }),
  toggleFilters: () => set(s => ({ showFilters: !s.showFilters })),
  updateTaskStatus: (id, status) => set(s => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, status } : t) })),
  setFilters: f => {
    set({ filters: f })
    syncFiltersToURL(f)
  },

  clearFilters: () => {
    set({ filters: EMPTY_FILTERS })
    syncFiltersToURL(EMPTY_FILTERS)
  },

  toggleStatus: s => {
    const f = { ...get().filters, statuses: toggleInArray(get().filters.statuses, s) }
    set({ filters: f })
    syncFiltersToURL(f)
  },

  togglePriority: p => {
    const f = { ...get().filters, priorities: toggleInArray(get().filters.priorities, p) }
    set({ filters: f })
    syncFiltersToURL(f)
  },

  toggleAssignee: id => {
    const f = { ...get().filters, assignees: toggleInArray(get().filters.assignees, id) }
    set({ filters: f })
    syncFiltersToURL(f)
  },

  setDateFrom: d => {
    const f = { ...get().filters, from: d }
    set({ filters: f })
    syncFiltersToURL(f)
  },

  setDateTo: d => {
    const f = { ...get().filters, to: d }
    set({ filters: f })
    syncFiltersToURL(f)
  },

  syncURLToState: () => set({ filters: parseURLFilters() }),

  tickCollaborators: () =>
    set(s => ({
      collaborators: s.collaborators.map(c => ({
        ...c,
        taskId: Math.random() > 0.35 ? c.taskId : rndId(),
      })),
    })),
}))
