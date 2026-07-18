"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"

export function NewListButton({ workspaceId }: { workspaceId: number }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const name = formData.get("name")
    const color_code = formData.get("color_code")

    try {
      await fetch("/api/lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, color_code, workspace_id: workspaceId }),
      })

      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to create list", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>
        <Plus className="w-4 h-4 mr-2" /> New List
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-ink-0 rounded-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-ink-150">
              <h2 className="text-lg font-semibold text-ink-900">Create New List</h2>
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
                  List Name
                </label>
                <Input id="name" name="name" required placeholder="Project Alpha" autoFocus />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-ink-900" htmlFor="color_code">
                  List Color
                </label>
                <div className="flex gap-2">
                  <input type="color" id="color_code" name="color_code" defaultValue="#4F46E5" className="h-9 w-16 p-1 border border-ink-300 rounded cursor-pointer" />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create List"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
