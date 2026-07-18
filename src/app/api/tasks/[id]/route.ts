import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id } = await params;
    const taskId = parseInt(id);
    // Destructure to prevent assigning relations directly if accidentally sent
    const { title, description, status, priority, due_date, assignee_id, position, technologies } = await req.json();

    const task = await prisma.task.findUnique({ where: { id: taskId }, include: { list: { include: { workspace: true } } } });
    
    if (!task || task.list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Task not found or unauthorized" } }, { status: 404 });
    }

    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (priority !== undefined) updateData.priority = priority;
    if (due_date !== undefined) updateData.due_date = due_date ? new Date(due_date) : null;
    if (assignee_id !== undefined) updateData.assignee_id = assignee_id;
    if (position !== undefined) updateData.position = position;
    if (technologies !== undefined) updateData.technologies = technologies;

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: { assignee: { select: { id: true, username: true } } }
    });

    return NextResponse.json(updatedTask);
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) return NextResponse.json({ error: { message: "Unauthorized" } }, { status: 401 });

    const { id } = await params;
    const taskId = parseInt(id);
    
    const task = await prisma.task.findUnique({ where: { id: taskId }, include: { list: { include: { workspace: true } } } });
    
    if (!task || task.list.workspace.owner_id !== Number((session.user as any).id)) {
      return NextResponse.json({ error: { message: "Task not found or unauthorized" } }, { status: 404 });
    }

    await prisma.task.delete({ where: { id: taskId } });

    return NextResponse.json({ message: "Task deleted" });
  } catch (error) {
    return NextResponse.json({ error: { message: "Server error" } }, { status: 500 });
  }
}
