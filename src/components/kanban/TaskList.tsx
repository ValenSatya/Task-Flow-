"use client"

import { useState, useEffect } from "react"
import { TaskRow } from "./TaskRow"
import { Button } from "@/components/ui/button"
import { Trash2, CheckCircle, RefreshCw } from "lucide-react"
import { useRouter } from "next/navigation"

export function TaskList({ initialTasks, listId, getStatusColor, getPriorityColor }: any) {
  const [tasks, setTasks] = useState<any[]>(initialTasks)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setTasks(initialTasks)
  }, [initialTasks])

  const allSelected = tasks.length > 0 && selectedIds.length === tasks.length

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(tasks.map((t: any) => t.id))
    }
  }

  const handleToggleSelect = (taskId: number) => {
    setSelectedIds(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    )
  }

  const handleQuickDone = async (task: any) => {
    const isDone = task.status === 'DONE'
    const newStatus = isDone ? 'TODO' : 'DONE'
    
    // Optimistic UI
    setTasks(prev => prev.map((t: any) => t.id === task.id ? { ...t, status: newStatus } : t))
    
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      router.refresh()
    } catch (e) {
      // Revert on error
      setTasks(initialTasks)
    }
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} tasks?`)) return;
    setLoading(true)
    try {
      await Promise.all(
        selectedIds.map(id => fetch(`/api/tasks/${id}`, { method: "DELETE" }))
      )
      setSelectedIds([])
      router.refresh()
      // We don't optimistically update here since refresh will handle it, but we could filter it out
      setTasks(prev => prev.filter((t: any) => !selectedIds.includes(t.id)))
    } catch (error) {
      console.error("Failed to delete tasks", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBulkStatus = async (newStatus: string) => {
    setLoading(true)
    try {
      await Promise.all(
        selectedIds.map(id => fetch(`/api/tasks/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }))
      )
      setSelectedIds([])
      router.refresh()
      setTasks(prev => prev.map((t: any) => selectedIds.includes(t.id) ? { ...t, status: newStatus } : t))
    } catch (error) {
      console.error("Failed to update tasks", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto relative pb-24">
      <div className="grid grid-cols-12 gap-4 px-4 py-2 text-xs font-semibold text-ink-500 uppercase tracking-wider">
        <div className="col-span-6 flex items-center gap-3">
          <input 
            type="checkbox" 
            className="w-4 h-4 rounded border-ink-300 text-accent-600 focus:ring-accent-500 cursor-pointer"
            checked={allSelected}
            onChange={handleToggleAll}
          />
          Task Name
        </div>
        <div className="col-span-2">Status</div>
        <div className="col-span-2">Priority</div>
        <div className="col-span-2">Due Date</div>
      </div>
      
      {tasks.length === 0 ? (
        <div className="py-12 text-center text-ink-500 bg-ink-0 rounded-lg border border-dashed border-ink-300">
          No tasks yet. Create one to get started.
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task: any) => (
            <TaskRow 
              key={task.id} 
              task={task} 
              selected={selectedIds.includes(task.id)}
              onToggleSelect={() => handleToggleSelect(task.id)}
              onQuickDone={() => handleQuickDone(task)}
            />
          ))}
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-ink-900 dark:bg-ink-0 dark:border dark:border-ink-300 text-ink-0 dark:text-ink-900 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-6 z-50 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2">
            <span className="bg-accent-600 text-white px-2.5 py-0.5 rounded-full text-sm font-medium">
              {selectedIds.length}
            </span>
            <span className="font-medium">Selected</span>
          </div>
          
          <div className="h-6 w-px bg-ink-700 dark:bg-ink-300" />
          
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="text-ink-300 hover:text-ink-0 dark:hover:text-ink-900 hover:bg-ink-800 dark:hover:bg-ink-100" onClick={() => handleBulkStatus('DONE')} disabled={loading}>
              <CheckCircle className="w-4 h-4 mr-2" /> Mark Done
            </Button>
            <Button size="sm" variant="ghost" className="text-ink-300 hover:text-ink-0 dark:hover:text-ink-900 hover:bg-ink-800 dark:hover:bg-ink-100" onClick={() => handleBulkStatus('IN_PROGRESS')} disabled={loading}>
              <RefreshCw className="w-4 h-4 mr-2" /> Mark In Progress
            </Button>
            <Button size="sm" variant="ghost" className="text-[#FCA5A5] hover:text-[#FECACA] hover:bg-ink-800 dark:hover:bg-ink-100" onClick={handleBulkDelete} disabled={loading}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
