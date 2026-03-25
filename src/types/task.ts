export type Status = "todo" | "in-progress" | "in-review" | "done";
export type Priority = 'critical' | 'high' | 'medium' | 'low';
export interface User {
    id: string 
    name : string
    initials : string
    color : string 
}
export interface Task  {
    id: string
    status: Status
    title: string
    priority: Priority
    dueDate: string
    startDate : string | null
    assigneeId: string
}
export interface Collaborator  {
    id : string
    initials : string
    taskId: string 
    color : string
    name : string
}
export interface Filters {
    statuses : Status[]
    priorities : Priority[]
    assignees : string[]
    from : string
    to : string
}
export type SortField = 'title' | 'priority' | 'dueDate'
export type SortDir = -1 | 1
export interface SortState {
    field : SortField | null
    dir : SortDir
}
export interface DueDateInfo {
    text : string
    type : 'overdue' | 'today' | 'soon' | 'normal'
}
export interface ColoumnConfig {
    label :  string  // kanban coloumn config 
    color :  string
}
export interface PriorityConfig{
    label : string 
    color : string
    dim :  string
}
