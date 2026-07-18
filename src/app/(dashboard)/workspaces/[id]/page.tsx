import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Plus, ListTodo, ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"
import { NewListButton } from "@/components/list/NewListButton"

export const dynamic = "force-dynamic"

export default async function WorkspaceDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null

  const { id } = await params;
  const workspaceId = parseInt(id);

  const workspace = await prisma.workspace.findUnique({
    where: { id: workspaceId },
    include: {
      lists: {
        include: { _count: { select: { tasks: true } } }
      }
    }
  })

  if (!workspace || workspace.owner_id !== Number((session.user as any).id)) {
    notFound()
  }

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <Link href="/workspaces" className="inline-flex items-center text-sm font-medium text-ink-500 hover:text-ink-900 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Workspaces
        </Link>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink-900 font-mono">{workspace.name}</h1>
            <p className="text-ink-500">{workspace.description || "No description"}</p>
          </div>
          <NewListButton workspaceId={workspace.id} />
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-ink-900 border-b border-ink-150 pb-2">Lists</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {workspace.lists.map(list => (
            <Link href={`/lists/${list.id}`} key={list.id}>
              <Card className="p-5 hover:border-accent-500 transition-colors h-full flex flex-col cursor-pointer border-l-4" style={{ borderLeftColor: list.color_code || '#4F46E5' }}>
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 rounded bg-ink-100 flex items-center justify-center mr-3">
                    <ListTodo className="w-4 h-4 text-ink-700" />
                  </div>
                  <h3 className="font-semibold text-ink-900">{list.name}</h3>
                </div>
                <div className="mt-auto text-sm font-medium text-ink-500">
                  {list._count.tasks} tasks
                </div>
              </Card>
            </Link>
          ))}
          {workspace.lists.length === 0 && (
            <div className="col-span-full py-12 text-center text-ink-500 bg-ink-100 rounded-lg border border-dashed border-ink-300">
              No lists in this workspace yet.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
