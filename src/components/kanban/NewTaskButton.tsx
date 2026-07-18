"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"

export function NewTaskButton({ listId }: { listId: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title")
    const description = formData.get("description")
    const priority = formData.get("priority")
    const due_date = formData.get("due_date")

    try {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
          due_date: due_date ? new Date(due_date as string).toISOString() : null,
          list_id: listId,
          status: "TODO"
        }),
      })

      setIsOpen(false)
      router.refresh() // Refetch data on server components
    } catch (error) {
      console.error("Failed to create task", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="w-4 h-4 mr-2" /> New Task
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-ink-0 rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-ink-150">
              <h2 className="text-lg font-semibold text-ink-900">Create New Task</h2>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-ink-100 text-ink-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="title">
                  Task Title
                </label>
                <Input id="title" name="title" required placeholder="What needs to be done?" autoFocus />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="description">
                  Description
                </label>
                <textarea 
                  id="description" 
                  name="description" 
                  rows={3}
                  className="flex w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-2 text-sm text-ink-900 shadow-sm transition-colors placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500 resize-none"
                  placeholder="Add more details..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="priority">
                  Priority
                </label>
                <select 
                  id="priority" 
                  name="priority"
                  className="flex h-9 w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-1 text-sm text-ink-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="due_date">
                  Due Date
                </label>
                <Input id="due_date" name="due_date" type="date" />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Task"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
