import type { DueDateInfo, Filters, Priority, Status, Task } from '../types/task'
import { PRIORITY_ORDER } from '../data/tasks'
export function getDueDateInfo(dateStr: string): DueDateInfo {
  const today = new Date();
  const due = new Date(dateStr);
  const diff = Math.floor((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)); // converting into days;
  if (diff === 0) {
    return { text: "Due Today", type: "today" };
  }
  if (diff < 0) {
    return { text: Math.abs(diff) + "d overdue", type: "overdue" };
  }
  if (diff <= 3) {
    return { text: diff + "d left", type: "soon" };
  }
  return {
    text: due.toDateString(),
    type: "normal",
  };
}
export function parseURLFilters(): Filters {
  const params = new URLSearchParams(window.location.search);
  return {
    statuses: params.getAll('s')   as Filters['statuses'],
    priorities: params.getAll('p')   as Filters['priorities'],
    assignees:params.getAll('a'),
    from: params.get('from')   ?? '',
    to: params.get('to')     ?? '',
  }
}
export function syncFiltersToURL(f: Filters): void {
  const params = new URLSearchParams();
  for (let i = 0; i < f.statuses.length; i++) {
    params.append("s", f.statuses[i]);
  }
  for (let i = 0; i < f.priorities.length; i++) {
    params.append("p", f.priorities[i]);
  }
  for (let i = 0; i < f.assignees.length; i++) {
    params.append("a", f.assignees[i]);
  }
  if (f.from !== "") {
    params.set("from", f.from);
  }

  if (f.to !== "") {
    params.set("to", f.to);
  }
  const query = params.toString();
  if (query) {
    window.history.pushState({}, "", "?" + query);
  } else {
    window.history.pushState({}, "", window.location.pathname);
  }
}
export function applyFilters(tasks: Task[], f: Filters): Task[] {
  return tasks.filter(t => {
    if (f.statuses.length && !f.statuses.includes(t.status))  return false
    if (f.priorities.length && !f.priorities.includes(t.priority)) return false
    if (f.assignees.length && !f.assignees.includes(t.assigneeId))return false
    if (f.from && t.dueDate < f.from) return false
    if (f.to && t.dueDate > f.to)  return false
    return true
  })
}
export function hasActiveFilters(f: Filters): boolean {
  return (
    f.statuses.length   > 0 ||
    f.priorities.length > 0 ||
    f.assignees.length  > 0 ||
    f.from !== '' ||
    f.to!== ''
  )
}
export const EMPTY_FILTERS: Filters = {
  statuses:[],
  priorities:[],
  assignees:[],
  from: '',
  to:'',
}
export function compareByField(
  a: Task,
  b: Task,
  field: 'title' | 'priority' | 'dueDate',
  dir: 1 | -1,
): number {
  let av: string | number = a[field] ?? ''
  let bv: string | number = b[field] ?? ''
  if (field === 'priority') {
    av = PRIORITY_ORDER.indexOf(a.priority)
    bv = PRIORITY_ORDER.indexOf(b.priority)
  }
  if (av < bv) return -dir
  if (av > bv) return  dir
  return 0
}
export function toggleInArray<T>(arr: T[], val: T): T[] {
  return arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]
}
