"use client"

import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Edit2, X, Trash2, Plus, CheckCircle2, Circle, Tag as TagIcon, Paperclip, Sparkles } from "lucide-react"
import { useRouter } from "next/navigation"
import { useRef } from "react"

export function EditTaskModal({ task, children }: { task: any, children?: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [isGeneratingAI, setIsGeneratingAI] = useState(false)
  
  const titleRef = useRef<HTMLInputElement>(null)
  const descRef = useRef<HTMLTextAreaElement>(null)
  const techRef = useRef<HTMLInputElement>(null)
  
  const [subtasks, setSubtasks] = useState<any[]>(task.subtasks || [])
  const [newSubtask, setNewSubtask] = useState("")
  
  const [availableTags, setAvailableTags] = useState<any[]>([])
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>((task.tags || []).map((t: any) => t.id))
  
  const [attachments, setAttachments] = useState<any[]>(task.attachments || [])
  const [uploadingAttachment, setUploadingAttachment] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const router = useRouter()

  useEffect(() => {
    if (isOpen) {
      // Fetch available tags for this task's list
      fetch(`/api/lists/${task.list_id}/tags`)
        .then(res => res.json())
        .then(data => setAvailableTags(Array.isArray(data) ? data : []))
        .catch(err => console.error(err))
      
      setSubtasks(task.subtasks || [])
      setSelectedTagIds((task.tags || []).map((t: any) => t.id))
      setAttachments(task.attachments || [])
    }
  }, [isOpen, task])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const title = formData.get("title")
    const description = formData.get("description")
    const priority = formData.get("priority")
    const status = formData.get("status")
    const due_date = formData.get("due_date")
    const technologies = formData.get("technologies")

    try {
      // Update Task Details
      await fetch(`/api/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          priority,
          status,
          technologies: technologies || null,
          due_date: due_date ? new Date(due_date as string).toISOString() : null,
        }),
      })

      // Update Tags
      await fetch(`/api/tasks/${task.id}/tags`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tagIds: selectedTagIds }),
      })

      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to update task", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await fetch(`/api/tasks/${task.id}`, { method: "DELETE" })
      setIsOpen(false)
      router.refresh()
    } catch (error) {
      console.error("Failed to delete task", error)
    }
  }

  // --- Subtask Handlers ---
  const handleAddSubtask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubtask.trim()) return
    try {
      const res = await fetch(`/api/subtasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: task.id, title: newSubtask })
      })
      const data = await res.json()
      setSubtasks([...subtasks, data])
      setNewSubtask("")
      router.refresh()
    } catch (error) { console.error(error) }
  }

  const handleToggleSubtask = async (subtaskId: number, currentStatus: boolean) => {
    try {
      setSubtasks(subtasks.map(st => st.id === subtaskId ? { ...st, is_completed: !currentStatus } : st))
      await fetch(`/api/subtasks/${subtaskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_completed: !currentStatus })
      })
      router.refresh()
    } catch (error) { console.error(error) }
  }

  const handleDeleteSubtask = async (subtaskId: number) => {
    try {
      setSubtasks(subtasks.filter(st => st.id !== subtaskId))
      await fetch(`/api/subtasks/${subtaskId}`, { method: "DELETE" })
      router.refresh()
    } catch (error) { console.error(error) }
  }

  // --- Attachment Handlers ---
  const handleAIGenerate = async () => {
    const title = titleRef.current?.value;
    const currentDescription = descRef.current?.value;
    if (!title) {
       alert("Please enter a title first!");
       return;
    }
    setIsGeneratingAI(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, currentDescription })
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to generate AI content");
        return;
      }
      
      if (data.description && descRef.current) {
        descRef.current.value = data.description;
      }
      if (data.technologies && techRef.current) {
        techRef.current.value = data.technologies;
      }
      if (data.subtasks && Array.isArray(data.subtasks)) {
        const newSubtaskPromises = data.subtasks.map((st: string) => 
          fetch("/api/subtasks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ task_id: task.id, title: st })
          }).then(r => r.json())
        );
        const addedSubtasks = await Promise.all(newSubtaskPromises);
        setSubtasks([...subtasks, ...addedSubtasks]);
        router.refresh();
      }
    } catch (e) {
      console.error(e);
      alert("Error contacting AI");
    } finally {
      setIsGeneratingAI(false);
    }
  }

  const handleAddAttachment = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return
    const file = e.target.files[0]
    setUploadingAttachment(true)
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await fetch(`/api/tasks/${task.id}/attachments`, {
        method: "POST",
        body: formData
      })
      if (res.ok) {
        const newAttachment = await res.json()
        setAttachments([...attachments, newAttachment])
        router.refresh()
      }
    } catch (err) {
      console.error("Failed to upload attachment", err)
    } finally {
      setUploadingAttachment(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleDeleteAttachment = async (attachmentId: number) => {
    try {
      setAttachments(attachments.filter(a => a.id !== attachmentId))
      await fetch(`/api/tasks/${task.id}/attachments/${attachmentId}`, { method: "DELETE" })
      router.refresh()
    } catch (err) { console.error(err) }
  }

  // Format date for date input: YYYY-MM-DD
  const formattedDate = task.due_date ? new Date(task.due_date).toISOString().split('T')[0] : '';
  const completedSubtasksCount = subtasks.filter(st => st.is_completed).length
  const subtasksProgress = subtasks.length > 0 ? Math.round((completedSubtasksCount / subtasks.length) * 100) : 0

  return (
    <>
      <div onClick={(e) => { e.stopPropagation(); setIsOpen(true); }} className="cursor-pointer inline-block w-full">
        {children || (
          <button className="p-1 rounded text-ink-500 hover:text-accent-600 hover:bg-ink-150 transition-colors">
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-900/50 backdrop-blur-sm p-4 overflow-y-auto animate-in fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="w-full max-w-2xl bg-ink-0 rounded-xl shadow-xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-ink-150 bg-ink-0 sticky top-0 z-10">
              <h2 className="text-lg font-semibold text-ink-900">Edit Task</h2>
              <div className="flex items-center gap-3">
                <Button 
                  type="button" 
                  onClick={handleAIGenerate} 
                  disabled={isGeneratingAI}
                  className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-md"
                  size="sm"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {isGeneratingAI ? "Generating..." : "✨ AI Auto-Fill"}
                </Button>
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded hover:bg-ink-100 text-ink-500 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-ink-0">
              <form id="edit-task-form" onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-ink-900" htmlFor="title">Task Title</label>
                  <Input id="title" name="title" required defaultValue={task.title} className="text-lg" ref={titleRef} />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-ink-900" htmlFor="description">Description</label>
                  <textarea 
                    id="description" 
                    name="description" 
                    rows={3}
                    defaultValue={task.description || ""}
                    ref={descRef}
                    className="flex w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-2 text-sm text-ink-900 shadow-sm transition-colors placeholder:text-ink-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-ink-900" htmlFor="status">Status</label>
                    <select 
                      id="status" 
                      name="status"
                      defaultValue={task.status}
                      className="flex h-9 w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-1 text-sm text-ink-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500"
                    >
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-ink-900" htmlFor="priority">Priority</label>
                    <select 
                      id="priority" 
                      name="priority"
                      defaultValue={task.priority}
                      className="flex h-9 w-full rounded-md border border-ink-300 bg-ink-0 px-3 py-1 text-sm text-ink-900 shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent-100 focus-visible:border-accent-500"
                    >
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="URGENT">Urgent</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-ink-900" htmlFor="due_date">Due Date</label>
                    <Input id="due_date" name="due_date" type="date" defaultValue={formattedDate} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-ink-900" htmlFor="technologies">Technologies / Tools</label>
                  <Input 
                    id="technologies" 
                    name="technologies" 
                    defaultValue={task.technologies || ""} 
                    ref={techRef}
                    placeholder="e.g. Figma, Flutter, React Native..." 
                  />
                  <p className="text-xs text-ink-500">Separate with commas</p>
                </div>

                {/* Tags Section */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-ink-900 flex items-center">
                    <TagIcon className="w-4 h-4 mr-2" /> Tags
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {availableTags.map(tag => {
                      const isSelected = selectedTagIds.includes(tag.id)
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => {
                            if (isSelected) setSelectedTagIds(selectedTagIds.filter(id => id !== tag.id))
                            else setSelectedTagIds([...selectedTagIds, tag.id])
                          }}
                          className={`px-3 py-1 text-xs rounded-full border transition-all ${
                            isSelected 
                              ? "border-accent-500 bg-accent-100 text-accent-600 font-medium" 
                              : "border-ink-300 text-ink-500 hover:bg-ink-150"
                          }`}
                          style={isSelected && tag.color ? { backgroundColor: `${tag.color}20`, borderColor: tag.color, color: tag.color } : {}}
                        >
                          {tag.name}
                        </button>
                      )
                    })}
                    {availableTags.length === 0 && <span className="text-xs text-ink-500 italic">No tags available in this workspace.</span>}
                  </div>
                </div>
              </form>

              {/* Subtasks Section (Outside main form so we can have a separate form for adding subtask) */}
              <div className="space-y-4 border-t border-ink-150 pt-6">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink-900">Checklist ({completedSubtasksCount}/{subtasks.length})</label>
                  <span className="text-xs text-ink-500 font-medium">{subtasksProgress}%</span>
                </div>
                
                {subtasks.length > 0 && (
                  <div className="w-full h-2 bg-ink-150 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-accent-500 transition-all duration-300"
                      style={{ width: `${subtasksProgress}%` }}
                    />
                  </div>
                )}

                <div className="space-y-2 mt-4">
                  {subtasks.map((st) => (
                    <div key={st.id} className="flex items-center justify-between group p-2 hover:bg-ink-100 rounded-md transition-colors">
                      <div className="flex items-center gap-3">
                        <button onClick={() => handleToggleSubtask(st.id, st.is_completed)} className="text-ink-500 hover:text-accent-500 transition-colors">
                          {st.is_completed ? <CheckCircle2 className="w-5 h-5 text-[#16A34A]" /> : <Circle className="w-5 h-5" />}
                        </button>
                        <span className={`text-sm ${st.is_completed ? 'line-through text-ink-300' : 'text-ink-900'}`}>
                          {st.title}
                        </span>
                      </div>
                      <button 
                        onClick={() => handleDeleteSubtask(st.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-ink-300 hover:text-[#DC2626] transition-all"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleAddSubtask} className="flex gap-2">
                  <Input 
                    value={newSubtask} 
                    onChange={e => setNewSubtask(e.target.value)} 
                    placeholder="Add an item..." 
                    className="flex-1"
                  />
                  <Button type="submit" variant="secondary" disabled={!newSubtask.trim()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </form>
              </div>

              {/* Attachments Section */}
              <div className="space-y-4 border-t border-ink-150 pt-6">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-ink-900 flex items-center gap-2">
                    <Paperclip className="w-4 h-4" /> Attachments ({attachments.length})
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={uploadingAttachment}>
                    <Plus className="w-4 h-4 mr-2" /> {uploadingAttachment ? "Uploading..." : "Add File"}
                  </Button>
                  <input type="file" className="hidden" ref={fileInputRef} onChange={handleAddAttachment} />
                </div>
                
                {attachments.length > 0 && (
                  <div className="grid gap-2 mt-4">
                    {attachments.map(att => (
                      <div key={att.id} className="flex items-center justify-between p-3 border border-ink-150 rounded-md bg-ink-50 group hover:border-ink-300 transition-colors">
                        <a href={att.file_url} target="_blank" rel="noreferrer" className="text-sm text-accent-600 hover:underline truncate flex-1 font-medium">
                          {att.file_name}
                        </a>
                        <span className="text-xs text-ink-400 mr-4">
                          {att.file_size ? (att.file_size / 1024).toFixed(1) + ' KB' : ''}
                        </span>
                        <button 
                          type="button"
                          onClick={() => handleDeleteAttachment(att.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-ink-300 hover:text-[#DC2626] transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            <div className="p-4 flex justify-between gap-3 border-t border-ink-150 bg-ink-0 sticky bottom-0">
              <Button type="button" variant="ghost" onClick={handleDelete} className="text-[#DC2626] hover:bg-[#DC2626]/10 hover:text-[#DC2626]">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" onClick={() => setIsOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" form="edit-task-form" disabled={loading}>
                  {loading ? "Saving..." : "Save Task"}
                </Button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
