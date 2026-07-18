import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id } = await params;
    const listId = parseInt(id);
    const list = await prisma.list.findUnique({ 
      where: { id: listId },
      include: { workspace: true }
    });

    if (!list || list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "List not found or unauthorized" } }, { status: 404 });
    }

    const tasks = await prisma.task.findMany({
      where: { list_id: listId },
      orderBy: { position: 'asc' },
      include: { assignee: { select: { id: true, username: true } } }
    });

    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
