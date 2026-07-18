import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { TaskList } from "@/components/kanban/TaskList"
import { CheckSquare } from "lucide-react"
import Link from "next/link"

export const dynamic = "force-dynamic"

export default async function TasksPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    redirect("/login")
  }

  // Fetch all tasks from all workspaces owned by the user
  const tasks = await prisma.task.findMany({
    where: {
      list: {
        workspace: {
          owner_id: Number((session.user as any).id)
        }
      }
    },
    include: {
      list: {
        include: {
          workspace: true
        }
      },
      subtasks: true,
      tags: true
    },
    orderBy: [
      { due_date: 'asc' },
      { priority: 'desc' }
    ]
  })

  // Group tasks
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const overdue = tasks.filter(t => t.due_date && new Date(t.due_date) < today && t.status !== 'DONE')
  const dueToday = tasks.filter(t => t.due_date && new Date(t.due_date) >= today && new Date(t.due_date) < tomorrow && t.status !== 'DONE')
  const upcoming = tasks.filter(t => t.due_date && new Date(t.due_date) >= tomorrow && t.status !== 'DONE')
  const noDate = tasks.filter(t => !t.due_date && t.status !== 'DONE')
  const completed = tasks.filter(t => t.status === 'DONE')

  return (
    <div className="flex flex-col h-full bg-ink-100 overflow-auto pb-24">
      <div className="border-b border-ink-150 bg-ink-0 p-6 flex items-center gap-3 sticky top-0 z-10 shadow-sm">
        <CheckSquare className="w-6 h-6 text-accent-500" />
        <h1 className="text-2xl font-bold text-ink-900 font-mono">My Tasks</h1>
      </div>

      <div className="max-w-5xl mx-auto w-full p-6 space-y-12">
        {overdue.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-[#DC2626] mb-4 flex items-center gap-2">
              Overdue <span className="bg-[#DC2626]/10 text-[#DC2626] px-2 py-0.5 rounded-full text-xs">{overdue.length}</span>
            </h2>
            <TaskList initialTasks={overdue} listId={-1} />
          </section>
        )}

        {dueToday.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-accent-600 mb-4 flex items-center gap-2">
              Due Today <span className="bg-accent-100 text-accent-600 px-2 py-0.5 rounded-full text-xs">{dueToday.length}</span>
            </h2>
            <TaskList initialTasks={dueToday} listId={-1} />
          </section>
        )}

        {upcoming.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-ink-900 mb-4 flex items-center gap-2">
              Upcoming <span className="bg-ink-150 text-ink-700 px-2 py-0.5 rounded-full text-xs">{upcoming.length}</span>
            </h2>
            <TaskList initialTasks={upcoming} listId={-1} />
          </section>
        )}

        {noDate.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-ink-900 mb-4 flex items-center gap-2">
              No Due Date <span className="bg-ink-150 text-ink-700 px-2 py-0.5 rounded-full text-xs">{noDate.length}</span>
            </h2>
            <TaskList initialTasks={noDate} listId={-1} />
          </section>
        )}
        
        {completed.length > 0 && (
          <section className="opacity-60 hover:opacity-100 transition-opacity">
            <h2 className="text-lg font-bold text-ink-700 mb-4 flex items-center gap-2">
              Completed <span className="bg-ink-150 text-ink-700 px-2 py-0.5 rounded-full text-xs">{completed.length}</span>
            </h2>
            <TaskList initialTasks={completed} listId={-1} />
          </section>
        )}

        {tasks.length === 0 && (
          <div className="text-center py-20 text-ink-500 bg-ink-0 rounded-lg border border-dashed border-ink-300">
            <CheckSquare className="w-12 h-12 mx-auto mb-4 text-ink-300" />
            <h3 className="text-lg font-semibold text-ink-900 mb-2">No tasks found</h3>
            <p className="mb-4">You don't have any tasks in any workspace yet.</p>
            <Link href="/workspaces" className="inline-flex bg-accent-500 text-ink-0 px-4 py-2 rounded-md hover:bg-accent-600 font-medium">
              Go to Workspaces
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
