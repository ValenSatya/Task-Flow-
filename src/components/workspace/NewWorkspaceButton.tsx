"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"

export function NewWorkspaceButton() {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name")
    const description = formData.get("description")

    try {
      await fetch("/api/workspaces", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      })

      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to create workspace", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="w-4 h-4 mr-2" /> New Workspace
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-ink-0 rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-ink-150">
              <h2 className="text-lg font-semibold text-ink-900">Create New Workspace</h2>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1 rounded hover:bg-ink-100 text-ink-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="name">
                  Workspace Name
                </label>
                <Input id="name" name="name" required placeholder="My Awesome Team" autoFocus />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="description">
                  Description (Optional)
                </label>
                <textarea 
                  id="description" 
                  name="description" 
                  rows={3}
                  className="flex w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-2 text-sm text-ink-900 shadow-sm transition-colors placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500 resize-none"
                  placeholder="What is this workspace for?"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create Workspace"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
