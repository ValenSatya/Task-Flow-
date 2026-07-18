"use client"

import { Badge } from "@/components/ui/badge"
import { EditTaskModal } from "./EditTaskModal"
import { CheckCircle2, Circle, Paperclip, CheckCircle } from "lucide-react"

export function TaskRow({ task, selected, onToggleSelect, onQuickDone }: { task: any, selected?: boolean, onToggleSelect?: () => void, onQuickDone?: () => void }) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO': return 'todo';
      case 'IN_PROGRESS': return 'progress';
      case 'DONE': return 'done';
      default: return 'todo';
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'low';
      case 'MEDIUM': return 'medium';
      case 'HIGH': return 'high';
      case 'URGENT': return 'urgent';
      default: return 'low';
    }
  }

  const isDone = task.status === 'DONE';

  return (
    <div className={`group relative transition-all duration-200 ${selected ? 'ring-2 ring-accent-500 shadow-md scale-[1.01]' : ''}`}>
      <div className={`grid grid-cols-12 gap-4 items-center p-4 bg-ink-0 rounded-lg border transition-colors shadow-sm ${selected ? 'border-accent-500' : 'border-ink-150 hover:border-ink-300'}`}>
        <div className="col-span-6 flex flex-col pr-8">
          <div className="flex items-center gap-3">
            <input 
              type="checkbox" 
              className="w-4 h-4 rounded border-ink-300 text-accent-600 focus:ring-accent-500 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity"
              checked={selected}
              onChange={onToggleSelect}
              style={{ opacity: selected ? 1 : undefined }}
            />
            <button 
              onClick={onQuickDone} 
              className={`flex-shrink-0 transition-colors ${isDone ? 'text-accent-500 hover:text-accent-600' : 'text-ink-300 hover:text-accent-500'}`}
            >
              {isDone ? <CheckCircle2 className="w-5 h-5 fill-accent-100" /> : <Circle className="w-5 h-5" />}
            </button>
            <span className={`font-medium truncate transition-colors ${isDone ? 'text-ink-400 line-through' : 'text-ink-900'}`}>
              {task.title}
            </span>
          </div>
          {/* Tags */}
          {(task.tags?.length > 0 || task.subtasks?.length > 0 || task.attachments?.length > 0) && (
            <div className="flex gap-2 mt-2 ml-[60px] flex-wrap relative z-10">
              {task.tags?.map((tag: any) => (
                <span 
                  key={tag.id} 
                  className="px-2 py-0.5 text-[10px] uppercase font-bold rounded-full border border-ink-300 text-ink-700"
                  style={tag.color ? { backgroundColor: `${tag.color}15`, borderColor: tag.color, color: tag.color } : {}}
                >
                  {tag.name}
                </span>
              ))}
              {task.technologies && task.technologies.split(',').map((tech: string, i: number) => (
                <span key={`tech-${i}`} className="px-2 py-0.5 text-[10px] font-medium rounded border border-accent-300 text-accent-600 bg-accent-100/50">
                  {tech.trim()}
                </span>
              ))}
              {task.subtasks?.length > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  {task.subtasks.filter((st: any) => st.is_completed).length}/{task.subtasks.length}
                </span>
              )}
              {task.attachments?.map((att: any) => (
                <a 
                  key={att.id}
                  href={att.file_url} 
                  target="_blank" 
                  rel="noreferrer"
                  className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center hover:bg-ink-200 transition-colors"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Paperclip className="w-3 h-3 mr-1 shrink-0" />
                  <span className="max-w-[80px] truncate">{att.file_name}</span>
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="col-span-2">
          <Badge variant={getStatusColor(task.status)}>{task.status.replace('_', ' ')}</Badge>
        </div>
        <div className="col-span-2">
          <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
        </div>
        <div className="col-span-2 text-sm text-ink-500 flex justify-between items-center">
          <span>{task.due_date ? new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '-'}</span>
          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
            <EditTaskModal task={task} />
          </div>
        </div>
      </div>
    </div>
  )
}
