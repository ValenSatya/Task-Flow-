import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const userId = Number((session.user as any).id);

    const tasks = await prisma.task.findMany({
      where: {
        list: {
          workspace: { owner_id: userId }
        }
      }
    });

    const total = tasks.length;
    const completed = tasks.filter(t => t.status === 'DONE').length;
    
    const now = new Date();
    const upcomingDate = new Date();
    upcomingDate.setDate(now.getDate() + 3);

    const overdue = tasks.filter(t => t.status !== 'DONE' && t.due_date && new Date(t.due_date) < now).length;
    const upcoming = tasks.filter(t => t.status !== 'DONE' && t.due_date && new Date(t.due_date) >= now && new Date(t.due_date) <= upcomingDate).length;

    const statusData = [
      { name: 'To Do', value: tasks.filter(t => t.status === 'TODO').length },
      { name: 'In Progress', value: tasks.filter(t => t.status === 'IN_PROGRESS').length },
      { name: 'Done', value: completed },
    ].filter(item => item.value > 0);

    const priorityData = [
      { name: 'LOW', count: tasks.filter(t => t.priority === 'LOW').length },
      { name: 'MEDIUM', count: tasks.filter(t => t.priority === 'MEDIUM').length },
      { name: 'HIGH', count: tasks.filter(t => t.priority === 'HIGH').length },
      { name: 'URGENT', count: tasks.filter(t => t.priority === 'URGENT').length },
    ].filter(item => item.count > 0);

    return NextResponse.json({
      total,
      completed,
      overdue,
      upcoming,
      statusData,
      priorityData
    });
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
