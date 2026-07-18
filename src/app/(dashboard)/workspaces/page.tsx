import { getServerSession } from "next-auth/next"
import { authOptions } from "@/app/api/auth/[...nextauth]/route"
import { prisma } from "@/lib/prisma"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { NewWorkspaceButton } from "@/components/workspace/NewWorkspaceButton"

export const dynamic = "force-dynamic"

export default async function WorkspacesPage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null

  const workspaces = await prisma.workspace.findMany({
    where: { owner_id: Number((session.user as any).id) },
    include: { lists: true }
  })

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-ink-900 font-mono">Workspaces</h1>
          <p className="text-ink-500">Manage your organizations and teams</p>
        </div>
        <NewWorkspaceButton />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workspaces.map(ws => (
          <Link href={`/workspaces/${ws.id}`} key={ws.id}>
            <Card className="p-6 hover:border-accent-500 transition-colors h-full flex flex-col cursor-pointer">
              <h2 className="text-lg font-semibold text-ink-900 mb-2">{ws.name}</h2>
              <p className="text-ink-500 text-sm flex-1">{ws.description || "No description"}</p>
              <div className="mt-4 pt-4 border-t border-ink-150 text-xs text-ink-500 font-medium">
                {ws.lists.length} lists
              </div>
            </Card>
          </Link>
        ))}
        {workspaces.length === 0 && (
          <div className="col-span-full py-12 text-center text-ink-500 bg-ink-100 rounded-lg border border-dashed border-ink-300">
            You don't have any workspaces yet. Create one to get started.
          </div>
        )}
      </div>
    </div>
  )
}
