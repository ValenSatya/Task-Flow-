import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { title, description, list_id, priority, due_date, status } = await req.json();
    if (!title || !list_id) return NextResponse.json({ error: { message: "Missing required fields" } }, { status: 400 });

    const list = await prisma.list.findUnique({ where: { id: list_id }, include: { workspace: true } });
    if (!list || list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Unauthorized for this list" } }, { status: 403 });
    }

    // Determine the next position
    const lastTask = await prisma.task.findFirst({
      where: { list_id, status: status || 'TODO' },
      orderBy: { position: 'desc' }
    });
    
    const nextPosition = lastTask ? lastTask.position + 1024 : 1024;

    const task = await prisma.task.create({
      data: {
        title,
        description,
        list_id,
        priority: priority || 'MEDIUM',
        status: status || 'TODO',
        due_date: due_date ? new Date(due_date) : null,
        position: nextPosition
      },
      include: { assignee: { select: { id: true, username: true } } }
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
