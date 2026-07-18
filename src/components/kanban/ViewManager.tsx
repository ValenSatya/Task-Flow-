"use client"

import { useState, useMemo } from "react"
import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import { TaskList } from "./TaskList"
import { KanbanBoard } from "./KanbanBoard"
import { CalendarView } from "./CalendarView"
import { CanvasBoard } from "./CanvasBoard"

export function ViewManager({ initialTasks, listId, view }: { initialTasks: any[], listId: number, view: string }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("ALL")
  const [sortBy, setSortBy] = useState("MANUAL")

  const filteredAndSortedTasks = useMemo(() => {
    let result = [...initialTasks]

    // 1. Search Filter
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase()
      result = result.filter(t => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
    }

    // 2. Priority Filter
    if (priorityFilter !== "ALL") {
      result = result.filter(t => t.priority === priorityFilter)
    }

    // 3. Sorting
    if (sortBy === "DUE_DATE") {
      result.sort((a, b) => {
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
      })
    } else if (sortBy === "PRIORITY") {
      const priorityWeight: Record<string, number> = { 'URGENT': 4, 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1 }
      result.sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0))
    } else {
      // MANUAL (default by position)
      result.sort((a, b) => a.position - b.position)
    }

    return result
  }, [initialTasks, searchQuery, priorityFilter, sortBy])

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 p-4 bg-ink-0 border-b border-ink-150 mb-4 rounded-xl shadow-sm mx-6 mt-4">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500" />
          <Input 
            placeholder="Search tasks..." 
            className="pl-9 bg-ink-100 border-none shadow-none focus-visible:ring-1 focus-visible:ring-accent-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative">
            <select 
              className="appearance-none bg-ink-100 border-none text-sm font-medium text-ink-700 py-2 pl-9 pr-8 rounded-md focus:ring-1 focus:ring-accent-500 cursor-pointer w-full"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="ALL">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
          </div>

          <div className="relative">
            <select 
              className="appearance-none bg-ink-100 border-none text-sm font-medium text-ink-700 py-2 pl-9 pr-8 rounded-md focus:ring-1 focus:ring-accent-500 cursor-pointer w-full"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="MANUAL">Custom Sort</option>
              <option value="DUE_DATE">Due Date</option>
              <option value="PRIORITY">Priority</option>
            </select>
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-auto px-6 pb-6">
        {view === 'calendar' ? (
          <CalendarView initialTasks={filteredAndSortedTasks} />
        ) : view === 'canvas' ? (
          <div className="h-full rounded-xl overflow-hidden border border-ink-150">
            <CanvasBoard initialTasks={filteredAndSortedTasks} listId={listId} />
          </div>
        ) : view === 'list' ? (
          <TaskList initialTasks={filteredAndSortedTasks} listId={listId} />
        ) : (
          <div className="h-full">
            <KanbanBoard initialTasks={filteredAndSortedTasks} listId={listId} />
          </div>
        )}
      </div>
    </div>
  )
}
