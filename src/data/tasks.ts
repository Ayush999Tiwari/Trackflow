import type { Task , User , Priority , Status} from "../types/task";
export const USERS : User[] = [
    { id: 'X1', name: 'Virat Kohli', initials: 'VK' , color :'#f43f5d'},
    { id: 'X2', name: 'Rohit Sharma', initials: 'RS' , color: '#3b82f6'},
    { id: 'X3', name: 'Ms Dhoni', initials: 'MSD', color: '#10b981' },
    { id: 'X4', name: 'Suresh Raina', initials: 'SR', color: '#f59e0b' },
    { id: 'X5', name: 'Yuvraj Singh', initials: 'YS', color: '#a855f7' },
    { id: 'X6', name: 'Virendra Sehwag', initials: 'VS', color: '#06b6d4' },
]
export const COLLAB_USERS = [
  { id: 'c1', name: 'Dinesh Kartik', initials: 'DK', color: '#e879f9' },
  { id: 'c2', name: 'Hardik Pandya', initials: 'HP', color: '#34d399' },
  { id: 'c3', name: 'Sanju Samson', initials: 'SS', color: '#fb923c' },
  { id: 'c4', name: 'Shivam Dube', initials: 'SD', color: '#60a5fa' },
]
export const  PRIORITY_ORDER: Priority[] = ['critical' , 'high' , 'medium' , 'low']
export const STATUS_ORDER: Status[]  = ['todo' , 'in-progress' , 'in-review' , 'done']
export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dim: string }> = {
  critical: { label: 'Critical', color: '#f43f5e', dim: 'rgba(244,63,94,.15)'},
  high: { label: 'High', color: '#f97316', dim: 'rgba(249,115,22,.15)'  },
  medium: { label: 'Medium', color: '#3b82f6', dim: 'rgba(59,130,246,.15)'  },
  low: { label: 'Low', color: '#6b7280', dim: 'rgba(107,114,128,.12)' },
}
export const STATUS_CONFIG: Record<Status, { label: string; color: string; }> = {
    'todo': { label : 'TO be done', color :'#6b7280'},
    'in-progress':{ label : 'In Progress', color:'#3b82f6'},
    'in-review':{label: 'To be checked', color:'#e0bf59'},
    'done':{ label : 'Completed', color:'#10b986'}
}
const VERBS = [
  'Implement', 'Refactor', 'Design', 'Build', 'Fix', 'Optimize', 'Update',
  'Migrate', 'Review', 'Deploy', 'Test', 'Document', 'Audit', 'Configure',
  'Integrate', 'Debug', 'Profile', 'Analyze', 'Monitor', 'Automate',
]
const NOUNS = [
  'authentication', 'dashboard', 'API', 'database', 'cache', 'pipeline',
  'notification', 'payment', 'search', 'analytics', 'export', 'import',
  'monitoring', 'webhook', 'scheduler', 'gateway', 'queue', 'registry',
  'indexer', 'proxy',
]
const SUFFIX = [
  'flow', 'service', 'component', 'module', 'system', 'layer', 'handler',
  'middleware', 'endpoint', 'schema', 'connector', 'adapter', 'parser',
  'validator', 'transformer',
]
const random = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)]
function makeTitle(i: number): string {
  const verb = random(VERBS);
  const noun = random(NOUNS);
  const suffix = random(SUFFIX);
  let title = verb + " " + noun + " " + suffix;
  if (i > 40) {
    title = title + " #" + i;
  }
  return title;
}
export function generateTasks(count: number = 520): Task[] {
  const tasks: Task[] = [];
  const now = new Date();
  for (let i = 0; i < count; i++) {
    let daysOff;
    if (Math.random() < 0.3) {
      daysOff = -Math.floor(Math.random() * 30);
    } else if (Math.random() < 0.1) {
      daysOff = 0;
    } else {
      daysOff = Math.floor(Math.random() * 60);
    }

    const due = new Date(now);
    due.setDate(due.getDate() + daysOff);
    let startDate: string | null = null;
    if (Math.random() > 0.2) {
      const start = new Date(due);
      start.setDate(start.getDate() - Math.floor(Math.random() * 10));
      startDate = start.toISOString().slice(0, 10);
    }

    const task: Task = {
      id:   `t$(i + 1)`,
      title: makeTitle(i),
      status: random(STATUS_ORDER),
      priority: random(PRIORITY_ORDER),
      assigneeId: random(USERS).id,
      dueDate: due.toISOString().slice(0, 10),
      startDate: startDate,
    };

    tasks.push(task);
  }

  return tasks;
}
