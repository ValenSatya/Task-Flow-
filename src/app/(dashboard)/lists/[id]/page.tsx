import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, LayoutList, LayoutGrid } from "lucide-react"
import { NewTaskButton } from "@/components/kanban/NewTaskButton"
import { ViewManager } from "@/components/kanban/ViewManager"

export const dynamic = "force-dynamic"

export default async function ListDetailsPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ view?: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null

  const { id } = await params;
  const listId = parseInt(id);
  const { view = 'list' } = await searchParams;

  const list = await prisma.list.findUnique({
    where: { id: listId },
    include: {
      workspace: true,
      tasks: {
        orderBy: { position: 'asc' },
        include: {
          subtasks: true,
          tags: true,
          attachments: true,
          dependents: true,
          dependencies: true
        }
      }
    }
  })

  if (!list || list.workspace.owner_id !== Number((session.user as any).id)) {
    notFound()
  }

  return (
    <div className="flex flex-col h-full">
      <div className="border-b border-ink-150 bg-ink-0 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-10">
        <div>
          <Link href={`/workspaces/${list.workspace_id}`} className="inline-flex items-center text-sm font-medium text-ink-500 hover:text-ink-900 mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to {list.workspace.name}
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: list.color_code || '#4F46E5' }} />
            <h1 className="text-2xl font-bold text-ink-900 font-mono">{list.name}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-ink-150 p-1 rounded-md">
            <Link 
              href={`/lists/${list.id}?view=list`}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                view === 'list' ? 'bg-ink-0 text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              List
            </Link>
            <Link 
              href={`/lists/${list.id}?view=board`}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                view === 'board' ? 'bg-ink-0 text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              Board
            </Link>
            <Link 
              href={`/lists/${list.id}?view=canvas`}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                view === 'canvas' ? 'bg-ink-0 text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              Canvas
            </Link>
            <Link 
              href={`/lists/${list.id}?view=calendar`}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                view === 'calendar' ? 'bg-ink-0 text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-900'
              }`}
            >
              Calendar
            </Link>
          </div>
          <NewTaskButton listId={listId} />
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <ViewManager initialTasks={list.tasks} listId={list.id} view={view} />
      </div>
    </div>
  )
}
