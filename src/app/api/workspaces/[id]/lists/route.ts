import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id } = await params;
    const workspaceId = parseInt(id);
    const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });

    if (!workspace || workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Workspace not found or unauthorized" } }, { status: 404 });
    }

    const lists = await prisma.list.findMany({
      where: { workspace_id: workspaceId },
      include: { tasks: true }
    });

    return NextResponse.json(lists);
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
